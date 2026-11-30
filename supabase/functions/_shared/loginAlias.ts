// Shared guard: an address registered as a (pending or active) login alias of an
// existing personal account may never get its own Auth account. Fails closed only
// when the alias feature exists but cannot be checked.
// deno-lint-ignore no-explicit-any
export async function isLoginAliasEmail(admin: any, email: string): Promise<boolean> {
  const { data, error } = await admin.rpc('login_alias_resolve', { _email: String(email).trim().toLowerCase(), _client_key: 'account-admin' })
  if (error) return !/does not exist|PGRST202|Could not find the function/i.test(error.message ?? '')
  const row = Array.isArray(data) ? data[0] : data
  return !!row?.is_alias
}
