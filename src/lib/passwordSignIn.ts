import { supabase } from "@/integrations/supabase/client";
import type { AliasSignInResult, PasswordSignInDeps } from "./loginAlias";

type AliasFn = (opts: { data: { email: string; password: string } }) => Promise<AliasSignInResult>;

/** Browser wiring for signInWithEmailPassword: Auth issues every session. */
export function passwordSignInDeps(aliasFn: AliasFn): PasswordSignInDeps {
  return {
    aliasSignIn: (email, password) => aliasFn({ data: { email, password } }),
    directSignIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    setSession: (s) => supabase.auth.setSession(s),
  };
}
