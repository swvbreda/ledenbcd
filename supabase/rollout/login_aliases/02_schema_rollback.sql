-- Removes alias sign-in entirely. Keeps identity_consolidations (history) unless empty.
DROP FUNCTION IF EXISTS public.login_alias_resolve(text,text), public.login_alias_revoke(uuid,uuid),
  public.login_alias_approve(uuid,uuid,text), public.login_alias_verify(uuid,uuid,text),
  public.login_alias_admin_request(uuid,uuid,text,text), public.login_alias_request(uuid,text,text),
  public.login_alias_rate_ok(text,int,interval);
DROP FUNCTION IF EXISTS public.login_aliases_on();
DROP TABLE IF EXISTS public.login_alias_settings, public.login_alias_attempts, public.login_alias_events, public.login_email_aliases;
