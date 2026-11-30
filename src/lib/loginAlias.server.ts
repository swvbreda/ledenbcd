import type { AliasSignInResult } from "./loginAlias";
import { normalizeLoginEmail } from "./loginAlias";

/** Non-secret DB switch (login_alias_settings). Missing table = off. */
export async function loginAliasesEnabled(): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const from = supabaseAdmin.from.bind(supabaseAdmin) as unknown as (t: string) => { select(c: string): { maybeSingle(): Promise<{ data: { enabled?: boolean } | null; error: unknown }> } };
  const { data, error } = await from("login_alias_settings").select("enabled").maybeSingle();
  return !error && data?.enabled === true;
}
const missingFn = (e: unknown) => /does not exist|PGRST202|Could not find the function/i.test(String((e as { message?: string; code?: string })?.message ?? "") + String((e as { code?: string })?.code ?? ""));

export interface AliasServerDeps {
  resolve(email: string, clientKey: string): Promise<{ is_alias: boolean; user_id: string | null }>;
  primaryEmail(userId: string): Promise<string | null>;
  passwordSignIn(email: string, password: string): Promise<{ access_token: string; refresh_token: string } | null>;
}

/**
 * Resolves an approved alias to its single owner and signs in with the owner's own
 * password through Auth. Auth issues the session; MFA/AAL2 gates apply afterwards.
 * Unknown/pending/revoked/rate-limited all return the same generic failure.
 */
export async function aliasPasswordSignIn(deps: AliasServerDeps, rawEmail: string, password: string, clientKey: string): Promise<AliasSignInResult> {
  const email = normalizeLoginEmail(rawEmail);
  const r = await deps.resolve(email, clientKey);
  if (!r.is_alias) return { alias: false };
  if (!r.user_id || password.length === 0) return { alias: true, ok: false };
  const primary = await deps.primaryEmail(r.user_id);
  if (!primary || normalizeLoginEmail(primary) === email) return { alias: true, ok: false };
  const session = await deps.passwordSignIn(primary, password);
  return session ? { alias: true, ok: true, session } : { alias: true, ok: false };
}

export async function adminDeps(): Promise<AliasServerDeps & { isAlias(email: string): Promise<boolean> }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const rpc = supabaseAdmin.rpc.bind(supabaseAdmin) as unknown as (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
  const resolve = async (email: string, clientKey: string) => {
    const { data, error } = await rpc("login_alias_resolve", { _email: email, _client_key: clientKey });
    // Fail closed: if resolution is unavailable, treat as an alias that cannot sign in.
    if (error) return missingFn(error) ? { is_alias: false, user_id: null } : { is_alias: true, user_id: null };
    const row = (Array.isArray(data) ? data[0] : data) as { is_alias?: boolean; user_id?: string | null } | undefined;
    return { is_alias: !!row?.is_alias, user_id: row?.user_id ?? null };
  };
  return {
    resolve,
    isAlias: async (email) => (await resolve(normalizeLoginEmail(email), "check")).is_alias,
    primaryEmail: async (id) => {
      const { data, error } = await supabaseAdmin.auth.admin.getUserById(id);
      if (error || !data.user || data.user.deleted_at) return null;
      return data.user.email ?? null;
    },
    passwordSignIn: async (email, password) => {
      const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
      if (!url || !key) return null;
      const { createClient } = await import("@supabase/supabase-js");
      const auth = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data, error } = await auth.auth.signInWithPassword({ email, password });
      if (error || !data.session) return null;
      return { access_token: data.session.access_token, refresh_token: data.session.refresh_token };
    },
  };
}
