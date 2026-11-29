import { useServerFn } from "@tanstack/react-start";
import { getMemberOwnershipLinks } from "@/lib/memberOwnership.functions";
import type { OwnershipResult } from "@/lib/memberOwnership.server";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { callerSupabase, boundedSignal } from "@/lib/callerClient";
import { isActiveShop } from "@/lib/registerActive";

export type MemberNetworkShop = {
  id: string;
  bron_id: string;
  naam: string;
  straat: string | null;
  huisnummer: string | null;
  huisnummer_toevoeging: string | null;
  postcode: string | null;
  plaats: string | null;
  gemeente: string | null;
  kvk_nummer: string | null;
  telt_mee: boolean | null;
  vervallen: boolean;
  status: string;
};
export type MemberShopNetwork = {
  eigen: MemberNetworkShop[];
  gelieerd: Array<
    MemberNetworkShop & {
      via_kvk: string;
      onderbouwing?: string;
      extern_url?: string | null;
    }
  >;
  eigendom_status?: "ok" | "fout";
  eigendom_reden?: string;
};
const columns =
  "id,bron_id,naam,straat,huisnummer,huisnummer_toevoeging,postcode,plaats,gemeente,kvk_nummer,telt_mee,vervallen,status";
export async function readMemberShopNetwork(
  db: any,
  memberId: number,
  signal?: AbortSignal,
): Promise<MemberShopNetwork> {
  const l = await db
    .from("coffeeshop_member_links")
    .select("register_id,member_id,status")
    .eq("member_id", memberId)
    .eq("status", "bevestigd")
    .abortSignal(boundedSignal(15000, signal));
  if (l.error)
    throw new Error(
      "De bevestigde shopkoppelingen konden niet worden geladen.",
    );
  if ((l.data ?? []).length >= 1000)
    throw new Error("De shopkoppelingen zijn niet volledig geladen.");
  const ids = new Set<string>((l.data ?? []).map((x: any) => x.register_id));
  if (!ids.size) return { eigen: [], gelieerd: [] };
  const shops: MemberNetworkShop[] = [];
  for (let from = 0; ; from += 1000) {
    if (from >= 10000)
      throw new Error("Het shopoverzicht is niet volledig geladen.");
    const r = await db
      .from("coffeeshop_register")
      .select(columns)
      .order("id")
      .range(from, from + 999)
      .abortSignal(boundedSignal(15000, signal));
    if (r.error)
      throw new Error("De shops konden niet volledig worden geladen.");
    shops.push(...(r.data ?? []));
    if ((r.data ?? []).length < 1000) break;
  }
  if ([...ids].some((id) => !shops.some((s) => s.id === id)))
    throw new Error(
      "Niet alle bevestigde shopkoppelingen konden worden gelezen.",
    );
  return projectMemberShopNetwork(shops, ids);
}
export function projectMemberShopNetwork(
  shops: MemberNetworkShop[],
  ids: Set<string>,
): MemberShopNetwork {
  const eigen = shops.filter((s) => ids.has(s.id) && isActiveShop(s));
  const kvks = new Set(
    eigen
      .map((s) => s.kvk_nummer?.trim())
      .filter((k): k is string => !!k && /^\d{8}$/.test(k)),
  );
  const seen = new Set<string>();
  const gelieerd = shops
    .filter(
      (s) =>
        !ids.has(s.id) &&
        isActiveShop(s) &&
        !!s.kvk_nummer &&
        kvks.has(s.kvk_nummer.trim()),
    )
    .flatMap((s) => {
      const key = s.bron_id || s.id;
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ ...s, via_kvk: s.kvk_nummer!.trim() }];
    });
  return { eigen, gelieerd };
}
export function combineMemberShopNetwork(
  local: MemberShopNetwork,
  ownership: OwnershipResult,
): MemberShopNetwork {
  if (ownership.status !== "ok")
    return {
      ...local,
      eigendom_status: "fout",
      eigendom_reden: ownership.reden,
    };
  const perId = new Map(local.gelieerd.map((s) => [s.bron_id, s]));
  const eigenIds = new Set(local.eigen.map((s) => s.bron_id));
  for (const s of ownership.shops) {
    if (eigenIds.has(s.bron_id)) continue;
    const old = perId.get(s.bron_id);
    perId.set(s.bron_id, {
      ...(old ?? {
        straat: null,
        huisnummer: null,
        huisnummer_toevoeging: null,
        postcode: null,
        plaats: null,
        kvk_nummer: null,
        telt_mee: true,
        vervallen: false,
        status: "",
        via_kvk: "",
      }),
      ...s,
      onderbouwing: s.onderbouwing,
    });
  }
  return { ...local, eigendom_status: "ok", gelieerd: [...perId.values()] };
}
export function useMemberShopNetwork(memberId: number) {
  const { user, isAdmin, isBoard } = useAuth();
  const eigendomOphalen = useServerFn(getMemberOwnershipLinks);
  return useQuery({
    queryKey: ["member-shop-network", user?.id, memberId],
    enabled:
      !!user &&
      (isAdmin || isBoard) &&
      Number.isSafeInteger(memberId) &&
      memberId > 0,
    queryFn: async ({ signal }) => {
      const db = await callerSupabase();
      const [local, ownership] = await Promise.all([
        readMemberShopNetwork(db, memberId, signal),
        eigendomOphalen({ data: { member_id: memberId } }).catch(
          () => ({ status: "fout" }) as const,
        ),
      ]);
      return combineMemberShopNetwork(local, ownership);
    },
    staleTime: 60000,
  });
}

export async function readMemberShopCounts(
  db: any,
  signal?: AbortSignal,
): Promise<Record<number, number>> {
  const links: Array<{ member_id: number; register_id: string }> = [];
  const activeIds = new Set<string>();
  for (let from = 0; ; from += 1000) {
    if (from >= 10000)
      throw new Error("De shopkoppelingen zijn niet volledig geladen.");
    const r = await db
      .from("coffeeshop_member_links")
      .select("id,register_id,member_id,status")
      .eq("status", "bevestigd")
      .order("id")
      .range(from, from + 999)
      .abortSignal(boundedSignal(15000, signal));
    if (r.error)
      throw new Error("De shopkoppelingen konden niet worden geladen.");
    links.push(...(r.data ?? []));
    if ((r.data ?? []).length < 1000) break;
  }
  const seen = new Set<string>();
  for (let from = 0; ; from += 1000) {
    if (from >= 10000)
      throw new Error("Het shopoverzicht is niet volledig geladen.");
    const r = await db
      .from("coffeeshop_register")
      .select("id,telt_mee,vervallen,status")
      .order("id")
      .range(from, from + 999)
      .abortSignal(boundedSignal(15000, signal));
    if (r.error) throw new Error("De shops konden niet worden geladen.");
    for (const s of r.data ?? []) {
      seen.add(s.id);
      if (isActiveShop(s)) activeIds.add(s.id);
    }
    if ((r.data ?? []).length < 1000) break;
  }
  if (links.some((l) => !seen.has(l.register_id)))
    throw new Error(
      "Niet alle bevestigde shopkoppelingen konden worden gelezen.",
    );
  const counts: Record<number, number> = {},
    perMember = new Map<number, Set<string>>();
  for (const l of links) {
    if (!activeIds.has(l.register_id)) continue;
    const ids = perMember.get(l.member_id) ?? new Set<string>();
    ids.add(l.register_id);
    perMember.set(l.member_id, ids);
  }
  for (const [id, ids] of perMember) counts[id] = ids.size;
  return counts;
}
export function useMemberShopCounts() {
  const { user, isAdmin, isBoard } = useAuth();
  return useQuery({
    queryKey: ["member-shop-counts", user?.id],
    enabled: !!user && (isAdmin || isBoard),
    queryFn: async ({ signal }) =>
      readMemberShopCounts(await callerSupabase(), signal),
    staleTime: 60000,
  });
}
