import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { aliasPasswordSignIn, adminDeps, loginAliasesEnabled } from "./loginAlias.server";
import type { AliasSignInResult } from "./loginAlias";

const signInInput = z.object({ email: z.string().max(254), password: z.string().max(200) });

/** Public: never reveals whether an account exists; never logs email or password. */
export const signInWithLoginAlias = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => signInInput.parse(v))
  .handler(async ({ data }): Promise<AliasSignInResult> => {
    if (!(await loginAliasesEnabled())) return { alias: false };
    const { getRequestIP } = await import("@tanstack/react-start/server");
    let clientKey = "-";
    try { clientKey = getRequestIP({ xForwardedFor: true }) ?? "-"; } catch { /* keep default */ }
    try { return await aliasPasswordSignIn(await adminDeps(), data.email, data.password, clientKey); }
    catch { return { alias: true, ok: false }; }
  });

type Rpc = (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: { message?: string } | null }>;
async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return { supabaseAdmin, rpc: supabaseAdmin.rpc.bind(supabaseAdmin) as unknown as Rpc };
}
const reason = (e: { message?: string } | null) =>
  e?.message?.includes("conflict") ? "Dit adres is al in gebruik of wacht op beoordeling door het bestuur."
  : e?.message?.includes("rate_limited") ? "Te veel aanvragen. Probeer het later opnieuw."
  : "Deze aanvraag is niet toegestaan.";

async function mailCode(to: string, code: string) {
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) throw new Error("mail unavailable");
  const r = await fetch(`${url}/functions/v1/send-transactional-email`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ templateName: "login-alias-verification", recipientEmail: to, idempotencyKey: `alias-${to}-${Date.now()}`, templateData: { code } }),
  });
  if (!r.ok) throw new Error("mail failed");
}

const statusInput = z.object({ enabled: z.boolean().optional() }).optional();
export const listLoginAliases = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => statusInput.parse(v))
  .handler(async ({ context }) => {
    if (!(await loginAliasesEnabled())) return { enabled: false as const, aliases: [] };
    // Caller-token read: RLS returns own rows, or all rows for admins.
    const { data, error } = await (context.supabase.from as unknown as (t: string) => { select(c: string): { order(c: string, o: object): Promise<{ data: unknown; error: unknown }> } })("login_email_aliases")
      .select("id,user_id,email,kind,status,verified_at,approved_at,revoked_at,created_at").order("created_at", { ascending: false });
    if (error) return { enabled: true as const, aliases: [], error: "Inlogadressen konden niet worden geladen." };
    return { enabled: true as const, self: context.userId, aliases: (data ?? []) as Array<{ id: string; user_id: string; email: string; kind: string; status: string; verified_at: string | null; approved_at: string | null; revoked_at: string | null; created_at: string }> };
  });

const requestInput = z.object({ email: z.string().email().max(254), kind: z.enum(["personal", "shared_department"]), forUserId: z.string().uuid().optional() });
export const requestLoginAlias = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => requestInput.parse(v))
  .handler(async ({ context, data }) => {
    if (!(await loginAliasesEnabled())) return { ok: false, message: "Extra inlogadressen zijn nog niet geactiveerd." };
    const { rpc } = await admin();
    const email = data.email.trim().toLowerCase();
    const { data: rows, error } = data.forUserId
      ? await rpc("login_alias_admin_request", { _actor: context.userId, _user_id: data.forUserId, _email: email, _kind: data.kind })
      : await rpc("login_alias_request", { _user_id: context.userId, _email: email, _kind: data.kind });
    if (error) return { ok: false, message: reason(error) };
    const row = (Array.isArray(rows) ? rows[0] : rows) as { alias_id: string; code: string } | undefined;
    if (!row) return { ok: false, message: reason(null) };
    try { await mailCode(email, row.code); } catch { return { ok: false, message: "De controlecode kon niet worden verstuurd. Probeer het later opnieuw." }; }
    return { ok: true, message: "We hebben een controlecode naar dit adres gestuurd." };
  });

const verifyInput = z.object({ aliasId: z.string().uuid(), code: z.string().regex(/^\d{6}$/) });
export const verifyLoginAlias = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => verifyInput.parse(v))
  .handler(async ({ context, data }) => {
    if (!(await loginAliasesEnabled())) return { ok: false };
    const { rpc } = await admin();
    const { data: ok, error } = await rpc("login_alias_verify", { _user_id: context.userId, _alias_id: data.aliasId, _code: data.code });
    return { ok: !error && ok === true };
  });

const decideInput = z.object({ aliasId: z.string().uuid(), action: z.enum(["approve", "revoke"]), note: z.string().max(500).optional() });
export const decideLoginAlias = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => decideInput.parse(v))
  .handler(async ({ context, data }) => {
    if (!(await loginAliasesEnabled())) return { ok: false, message: "Niet geactiveerd." };
    const { rpc } = await admin();
    const { data: ok, error } = data.action === "approve"
      ? await rpc("login_alias_approve", { _actor: context.userId, _alias_id: data.aliasId, _note: data.note ?? "" })
      : await rpc("login_alias_revoke", { _actor: context.userId, _alias_id: data.aliasId });
    if (error || ok !== true) return { ok: false, message: reason(error) };
    return { ok: true, message: data.action === "approve" ? "Inlogadres goedgekeurd." : "Inlogadres ingetrokken." };
  });

const externSignUpInput = z.object({ email: z.string().email().max(254), password: z.string().min(8).max(200), redirectTo: z.string().url().max(300) });
/** Extern self-signup through the server so a login alias can never become a second account. */
export const externSignUp = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => externSignUpInput.parse(v))
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    const origin = new URL(data.redirectTo).origin;
    if (!/^https:\/\/(leden\.coffeeshopbond\.nl|[a-z0-9-]+\.lovable\.app)$/.test(origin) && !origin.startsWith("http://localhost")) return { ok: false as const };
    const deps = await adminDeps();
    // Same answer as a real signup: never reveal that the address is an alias.
    if (await deps.isAlias(email)) return { ok: true as const };
    const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return { ok: false as const };
    const { createClient } = await import("@supabase/supabase-js");
    const auth = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: r, error } = await auth.auth.signUp({ email, password: data.password, options: { emailRedirectTo: `${origin}/extern-login` } });
    if (error || r.session) return { ok: false as const };
    return { ok: true as const };
  });

/** Admin-only: status of the fixed department-address designations. */
export const listAliasDesignations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { rpc } = await admin();
    const { data: isAdmin } = await rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (isAdmin !== true || !(await loginAliasesEnabled())) return [];
    const { data, error } = await rpc("login_alias_designation_status", {});
    if (error) return [];
    return (data ?? []) as Array<{ alias_email: string; person_label: string; person_email: string; has_account: boolean; alias_status: string | null }>;
  });

/** Admin assignment without mail or code; actor is the verified session user, never caller input. */
export const linkAliasDirect = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ aliasEmail: z.string().email().max(254) }).parse(v))
  .handler(async ({ context, data }) => {
    if (!(await loginAliasesEnabled())) return { ok: false, message: "Niet geactiveerd." };
    const { rpc } = await admin();
    const { data: r, error } = await rpc("login_alias_admin_link", { _actor: context.userId, _alias_email: data.aliasEmail.trim().toLowerCase() });
    if (error) return { ok: false, message: error.message?.includes("no_account") ? "De aangewezen persoon heeft (nog) geen eenduidig actief account." : reason(error) };
    return { ok: true, message: r === "already_active" ? "Was al gekoppeld." : "Direct gekoppeld." };
  });

export type BoardAliasStatus = {
  board_id: string; person_label: string; person_email: string;
  alias_email: string | null; status: "ready" | "active" | "blocked" | "unchanged" | "skipped";
  blocker: string | null;
};

export const listBoardAliasDesignations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<BoardAliasStatus[]> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || isAdmin !== true) throw new Error("Niet toegestaan.");
    const { rpc } = await admin();
    const { data, error } = await rpc("login_alias_board_status", {});
    if (error) throw new Error("Bestuurskoppelingen konden niet worden geladen.");
    return (data ?? []) as BoardAliasStatus[];
  });

export const linkBoardAliasDirect = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => z.object({ boardId: z.string().uuid() }).strict().parse(v))
  .handler(async ({ context, data }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || isAdmin !== true) throw new Error("Niet toegestaan.");
    const { rpc } = await admin();
    const { data: result, error } = await rpc("login_alias_board_link", { _actor: context.userId, _board_id: data.boardId });
    if (error) return { ok: false, message: "Niet gekoppeld. Controleer de actuele blokkade bij dit bestuurslid." };
    return { ok: true, message: result === "already_active" ? "Was al gekoppeld." : "Direct gekoppeld." };
  });
