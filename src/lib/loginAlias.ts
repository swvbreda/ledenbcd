/** Client-safe login-alias helpers. Aliases never change which account or rights a user has. */
export const GENERIC_LOGIN_ERROR =
  "Ongeldig e-mailadres of wachtwoord. Tik op het oogje om te controleren wat je hebt ingetypt.";

export function normalizeLoginEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export type AliasSignInResult =
  | { alias: false }
  | { alias: true; ok: false }
  | { alias: true; ok: true; session: { access_token: string; refresh_token: string } };

export interface PasswordSignInDeps {
  aliasSignIn(email: string, password: string): Promise<AliasSignInResult>;
  directSignIn(email: string, password: string): Promise<{ error: { message: string } | null }>;
  setSession(s: { access_token: string; refresh_token: string }): Promise<{ error: unknown }>;
}

/**
 * One path for typed and biometric password login. A known alias is decided on the
 * server and never falls back to a direct Auth login with that address, so an old
 * account that still carries the address cannot be opened.
 */
export async function signInWithEmailPassword(deps: PasswordSignInDeps, rawEmail: string, password: string): Promise<{ error: string | null; invalidCredentials: boolean }> {
  const email = normalizeLoginEmail(rawEmail);
  let alias: AliasSignInResult = { alias: false };
  try { alias = await deps.aliasSignIn(email, password); } catch { alias = { alias: false }; }
  if (alias.alias) {
    if (!alias.ok) return { error: GENERIC_LOGIN_ERROR, invalidCredentials: true };
    const { error } = await deps.setSession(alias.session);
    return error ? { error: "Inloggen is tijdelijk niet mogelijk. Probeer het opnieuw.", invalidCredentials: false } : { error: null, invalidCredentials: false };
  }
  const { error } = await deps.directSignIn(email, password);
  if (!error) return { error: null, invalidCredentials: false };
  const invalid = error.message === "Invalid login credentials";
  return { error: invalid ? GENERIC_LOGIN_ERROR : error.message, invalidCredentials: invalid };
}
