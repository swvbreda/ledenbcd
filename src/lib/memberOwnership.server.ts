import { sourceOrigin } from "./bcdDocumenten";
import { isActiveShop } from "./registerActive";
export type OwnershipPeer = {
  id: string;
  bron_id: string;
  naam: string;
  gemeente: string | null;
  extern_url: string | null;
  soorten: Array<"ubo" | "holding">;
  onderbouwing: string;
};
export type OwnershipResult =
  { status: "ok"; shops: OwnershipPeer[] } | { status: "fout"; reden?: string };

/** Safe stage code only; never return exception text, URLs or credentials. */
export function ownershipFailureReason(e: unknown): string {
  const m = e instanceof Error ? e.message : "";
  if (m === "geen_toegang" || m.startsWith("Geen toegang"))
    return "geen_toegang";
  if (
    m === "niet_geconfigureerd" ||
    m.includes("koppeling is niet beschikbaar")
  )
    return "niet_geconfigureerd";
  if (m.includes("later opnieuw")) return "limiet";
  if (
    m.includes("niet volledig") ||
    m.includes("bronidentiteit") ||
    m.includes("Dubbele bronbinding")
  )
    return "lokale_lezing";
  if (m === "bron_toegang") return "bron_toegang";
  if (
    m.includes("nog niet") ||
    m.includes("bronselectie") ||
    m.includes("bronverband") ||
    m.includes("te groot") ||
    e instanceof SyntaxError
  )
    return "bron_formaat";
  if ((e as any)?.name === "TimeoutError" || (e as any)?.name === "AbortError")
    return "bron_timeout";
  if (/^bron_http_\d{3}$/.test(m)) return m;
  if (e instanceof TypeError) return "bron_runtime";
  return "bron_onbereikbaar";
}
const uuid = (v: unknown): v is string =>
  typeof v === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const text = (v: unknown, max: number) =>
  typeof v === "string" && v.length <= max;
/** Existing caller RLS -> confirmed own shops -> existing protected monitor connection.
 * No writes, new credentials, UBO cache inference or paid provider lookups.
 */
export async function readMemberOwnershipLinks(
  ctx: { supabase: any; userId: string },
  memberId: number,
  env: { origin: string | undefined; key: string | undefined },
  fetcher: typeof fetch = fetch,
): Promise<OwnershipResult> {
  const [admin, board] = await Promise.all([
    ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" }),
    ctx.supabase.rpc("is_board_member", { _user_id: ctx.userId }),
  ]);
  if (
    admin.error ||
    board.error ||
    !(admin.data === true || board.data === true)
  )
    throw new Error("Geen toegang tot ondernemingsverbanden.");
  const links = await ctx.supabase
    .from("coffeeshop_member_links")
    .select("register_id")
    .eq("member_id", memberId)
    .eq("status", "bevestigd")
    .limit(101);
  if (links.error || (links.data ?? []).length > 100)
    throw new Error("Shopkoppelingen konden niet volledig worden gelezen.");
  if (!links.data?.length) return { status: "ok", shops: [] };
  const own = await ctx.supabase
    .from("coffeeshop_register")
    .select("id,bron_id,telt_mee,vervallen,status")
    .in(
      "id",
      links.data.map((r: any) => r.register_id),
    )
    .limit(101);
  if (
    own.error ||
    (own.data ?? []).length !==
      new Set(links.data.map((r: any) => r.register_id)).size
  )
    throw new Error("De eigen shops konden niet volledig worden gelezen.");
  const roots = [
    ...new Set<string>(
      own.data.filter(isActiveShop).map((r: any) => r.bron_id),
    ),
  ];
  if (!roots.length) return { status: "ok", shops: [] };
  if (roots.some((id) => !uuid(id)))
    throw new Error("De bronidentiteit ontbreekt.");
  const origin = sourceOrigin(env.origin ?? "https://coffeeshopbeleid.com");
  if (!env.key)
    throw new Error(
      "De bestaande Beleidsmonitor-koppeling is niet beschikbaar.",
    );
  const rate = await ctx.supabase.rpc("bcd_documenten_rate_hit");
  if (rate.error || rate.data !== true)
    throw new Error("Probeer het ophalen van verbanden later opnieuw.");
  const url = new URL("/api/public/leden-dossier", origin);
  url.searchParams.set("verbanden", roots.join(","));
  // A plain AbortController also works in runtimes without AbortSignal.timeout.
  // The same bound covers the response body, not just receipt of headers.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  let body: string;
  try {
    const response = await fetcher(url, {
      headers: { "x-bcd-sleutel": env.key },
      // Workers rejects redirect:error before sending. Manual mode never forwards the key.
      redirect: "manual",
      signal: controller.signal,
    });
    if (!response.ok)
      throw new Error(
        response.status === 401 || response.status === 403
          ? "bron_toegang"
          : `bron_http_${response.status}`,
      );
    body = await response.text();
  } finally {
    clearTimeout(timer);
  }
  if (body.length > 2 * 1024 * 1024) throw new Error("Bronantwoord te groot.");
  const payload = JSON.parse(body);
  if (
    payload.ok !== true ||
    payload.verband_schema !== 1 ||
    !Array.isArray(payload.verbanden) ||
    payload.verbanden.length !== roots.length
  )
    throw new Error("De bron ondersteunt deze verbandlezing nog niet.");
  const gezien = new Set<string>(),
    peers = new Map<string, any>();
  for (const group of payload.verbanden) {
    if (
      !roots.includes(group.vergunning_id) ||
      gezien.has(group.vergunning_id) ||
      !Array.isArray(group.verbanden) ||
      group.verbanden.length > 1000
    )
      throw new Error("Onvolledige bronselectie.");
    gezien.add(group.vergunning_id);
    for (const p of group.verbanden) {
      if (
        !uuid(p.vergunning_id) ||
        !(p.naam === null || text(p.naam, 250)) ||
        !(p.gemeente === null || text(p.gemeente, 120)) ||
        !text(p.onderbouwing, 5000) ||
        !Array.isArray(p.soorten) ||
        !p.soorten.length ||
        p.soorten.some((s: any) => !["ubo", "holding"].includes(s))
      )
        throw new Error("Ongeldig bronverband.");
      if (roots.includes(p.vergunning_id)) continue;
      const old = peers.get(p.vergunning_id);
      peers.set(p.vergunning_id, {
        ...p,
        soorten: [...new Set([...(old?.soorten ?? []), ...p.soorten])],
        onderbouwing: [
          ...new Set([old?.onderbouwing, p.onderbouwing].filter(Boolean)),
        ].join(" · "),
      });
    }
  }
  if (!peers.size) return { status: "ok", shops: [] };
  const local = await ctx.supabase
    .from("coffeeshop_register")
    .select("id,bron_id,telt_mee,vervallen,status")
    .in("bron_id", [...peers.keys()])
    .limit(1001);
  if (local.error || (local.data ?? []).length >= 1000)
    throw new Error(
      "De bijbehorende shopdossiers konden niet volledig worden gelezen.",
    );
  const shops: OwnershipPeer[] = [];
  for (const [bron_id, p] of peers) {
    const matches = (local.data ?? []).filter(
      (r: any) => r.bron_id === bron_id,
    );
    // A locally retired shop is never shown as current; an unsynchronised one has
    // a direct source link, explicitly no invented local register binding.
    if (matches.length > 1)
      throw new Error("Dubbele bronbinding in het register.");
    if (matches.length && !isActiveShop(matches[0])) continue;
    const id = matches[0]?.id ?? bron_id;
    shops.push({
      id,
      bron_id,
      naam: p.naam ?? "Coffeeshopdossier",
      gemeente: p.gemeente,
      extern_url: matches.length
        ? null
        : `https://coffeeshopbeleid.com/vergunningen/${bron_id}`,
      soorten: p.soorten,
      onderbouwing: p.onderbouwing,
    });
  }
  return { status: "ok", shops };
}
