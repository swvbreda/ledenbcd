-- Login aliases: extra verified sign-in addresses for ONE existing auth user.
-- Not a migration. Idempotent. No auto role grants, no merging by name/email/member id.
CREATE TABLE IF NOT EXISTS public.login_email_aliases(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL CHECK (email = lower(btrim(email)) AND length(email) <= 254 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  kind text NOT NULL CHECK (kind IN ('personal','shared_department')),
  status text NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification','pending_approval','active','revoked')),
  code_hash text, code_expires_at timestamptz, code_attempts int NOT NULL DEFAULT 0,
  verified_at timestamptz, verification_method text,
  approved_by uuid, approved_at timestamptz, decision_note text,
  revoked_by uuid, revoked_at timestamptz,
  created_by uuid, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS login_email_aliases_live_email ON public.login_email_aliases(email) WHERE status <> 'revoked';
CREATE TABLE IF NOT EXISTS public.login_alias_events(
  id bigserial PRIMARY KEY, alias_id uuid, user_id uuid, event text NOT NULL, actor uuid,
  detail jsonb NOT NULL DEFAULT '{}', at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS public.login_alias_attempts(key text NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS login_alias_attempts_key ON public.login_alias_attempts(key, at);
CREATE TABLE IF NOT EXISTS public.identity_consolidations(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), decision_key text UNIQUE NOT NULL,
  canonical_user_id uuid NOT NULL, retired_user_id uuid NOT NULL, decision_note text NOT NULL,
  snapshot jsonb NOT NULL, status text NOT NULL DEFAULT 'applied' CHECK (status IN ('applied','rolled_back')),
  applied_at timestamptz NOT NULL DEFAULT now(), rolled_back_at timestamptz);

-- Non-secret on/off switch (single row). Off = aliases ignored everywhere.
CREATE TABLE IF NOT EXISTS public.login_alias_settings(id boolean PRIMARY KEY DEFAULT true CHECK (id), enabled boolean NOT NULL DEFAULT false, updated_at timestamptz NOT NULL DEFAULT now());
INSERT INTO public.login_alias_settings(id) VALUES (true) ON CONFLICT DO NOTHING;
REVOKE ALL ON public.login_alias_settings FROM anon, authenticated;
GRANT SELECT ON public.login_alias_settings TO authenticated;
GRANT ALL ON public.login_alias_settings TO service_role;
ALTER TABLE public.login_alias_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read alias switch" ON public.login_alias_settings;
CREATE POLICY "read alias switch" ON public.login_alias_settings FOR SELECT TO authenticated USING (true);
CREATE OR REPLACE FUNCTION public.login_aliases_on() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT enabled FROM login_alias_settings WHERE id), false) $$;

REVOKE ALL ON public.login_email_aliases, public.login_alias_events, public.login_alias_attempts, public.identity_consolidations FROM anon, authenticated;
GRANT SELECT (id,user_id,email,kind,status,verified_at,approved_at,revoked_at,created_at) ON public.login_email_aliases TO authenticated;
GRANT SELECT ON public.identity_consolidations TO authenticated;
GRANT ALL ON public.login_email_aliases, public.login_alias_events, public.login_alias_attempts, public.identity_consolidations TO service_role;
GRANT USAGE ON SEQUENCE public.login_alias_events_id_seq TO service_role;
ALTER TABLE public.login_email_aliases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_alias_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_alias_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.identity_consolidations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own or admin aliases" ON public.login_email_aliases;
CREATE POLICY "own or admin aliases" ON public.login_email_aliases FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
DROP POLICY IF EXISTS "admin consolidations" ON public.identity_consolidations;
CREATE POLICY "admin consolidations" ON public.identity_consolidations FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));

-- Eligible owners: board members or admins; a local spokesperson becomes eligible
-- only through an explicit admin approval (designation is the approval itself).
CREATE OR REPLACE FUNCTION public.login_alias_rate_ok(_key text, _max int, _window interval)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int;
BEGIN
  DELETE FROM login_alias_attempts WHERE at < now() - interval '1 day';
  SELECT count(*) INTO n FROM login_alias_attempts WHERE key = _key AND at > now() - _window;
  INSERT INTO login_alias_attempts(key) VALUES (_key);
  RETURN n < _max;
END $$;

-- Returns a plaintext code ONCE to the trusted server, which mails it to the alias.
CREATE OR REPLACE FUNCTION public.login_alias_request(_user_id uuid, _email text, _kind text)
RETURNS TABLE(alias_id uuid, code text) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e text := lower(btrim(_email)); c text; a uuid;
BEGIN
  IF NOT login_aliases_on() THEN RAISE EXCEPTION 'not_allowed'; END IF;
  IF _user_id IS NULL OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id=_user_id AND deleted_at IS NULL) THEN RAISE EXCEPTION 'not_allowed'; END IF;
  IF NOT (has_role(_user_id,'admin') OR is_board_member(_user_id) OR EXISTS
     (SELECT 1 FROM login_email_aliases WHERE user_id=_user_id AND status='active')) THEN
    -- spokespeople: admin creates the request for them via login_alias_admin_request
    RAISE EXCEPTION 'not_allowed';
  END IF;
  IF NOT login_alias_rate_ok('req:'||_user_id::text, 5, interval '1 hour') THEN RAISE EXCEPTION 'rate_limited'; END IF;
  -- Conflict: address already belongs to any (other) auth account -> block until reviewed.
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email)=e AND deleted_at IS NULL) THEN RAISE EXCEPTION 'conflict'; END IF;
  IF EXISTS (SELECT 1 FROM login_email_aliases WHERE email=e AND status<>'revoked' AND user_id<>_user_id) THEN RAISE EXCEPTION 'conflict'; END IF;
  c := lpad((('x'||encode(extensions.gen_random_bytes(4),'hex'))::bit(32)::bigint % 1000000)::text, 6, '0');
  SELECT id INTO a FROM login_email_aliases WHERE email=e AND user_id=_user_id AND status IN ('pending_verification','pending_approval','active');
  IF a IS NOT NULL AND (SELECT status FROM login_email_aliases WHERE id=a) <> 'pending_verification' THEN RAISE EXCEPTION 'conflict'; END IF;
  IF a IS NULL THEN
    INSERT INTO login_email_aliases(user_id,email,kind,created_by) VALUES (_user_id,e,_kind,_user_id) RETURNING id INTO a;
  END IF;
  UPDATE login_email_aliases SET code_hash=encode(extensions.digest(a::text||':'||c,'sha256'),'hex'),
    code_expires_at=now()+interval '15 minutes', code_attempts=0, kind=_kind, updated_at=now() WHERE id=a;
  INSERT INTO login_alias_events(alias_id,user_id,event,actor) VALUES (a,_user_id,'requested',_user_id);
  RETURN QUERY SELECT a, c;
END $$;

CREATE OR REPLACE FUNCTION public.login_alias_admin_request(_actor uuid, _user_id uuid, _email text, _kind text)
RETURNS TABLE(alias_id uuid, code text) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e text := lower(btrim(_email)); c text; a uuid;
BEGIN
  IF NOT login_aliases_on() THEN RAISE EXCEPTION 'not_allowed'; END IF;
  IF NOT has_role(_actor,'admin') THEN RAISE EXCEPTION 'not_allowed'; END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id=_user_id AND deleted_at IS NULL) THEN RAISE EXCEPTION 'not_allowed'; END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email)=e AND deleted_at IS NULL)
     OR EXISTS (SELECT 1 FROM login_email_aliases WHERE email=e AND status<>'revoked') THEN RAISE EXCEPTION 'conflict'; END IF;
  c := lpad((('x'||encode(extensions.gen_random_bytes(4),'hex'))::bit(32)::bigint % 1000000)::text, 6, '0');
  INSERT INTO login_email_aliases(user_id,email,kind,created_by,code_expires_at) VALUES (_user_id,e,_kind,_actor,now()+interval '15 minutes') RETURNING id INTO a;
  UPDATE login_email_aliases SET code_hash=encode(extensions.digest(a::text||':'||c,'sha256'),'hex') WHERE id=a;
  INSERT INTO login_alias_events(alias_id,user_id,event,actor) VALUES (a,_user_id,'requested_by_admin',_actor);
  RETURN QUERY SELECT a, c;
END $$;

-- Ownership proof: only the code from the alias mailbox, entered by the signed-in owner.
CREATE OR REPLACE FUNCTION public.login_alias_verify(_user_id uuid, _alias_id uuid, _code text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r login_email_aliases;
BEGIN
  SELECT * INTO r FROM login_email_aliases WHERE id=_alias_id AND user_id=_user_id FOR UPDATE;
  IF NOT FOUND OR r.status<>'pending_verification' OR r.code_hash IS NULL OR r.code_expires_at < now() OR r.code_attempts >= 5 THEN RETURN false; END IF;
  IF r.code_hash <> encode(extensions.digest(_alias_id::text||':'||coalesce(_code,''),'sha256'),'hex') THEN
    UPDATE login_email_aliases SET code_attempts=code_attempts+1, updated_at=now() WHERE id=_alias_id;
    INSERT INTO login_alias_events(alias_id,user_id,event,actor) VALUES (_alias_id,_user_id,'verify_failed',_user_id);
    RETURN false;
  END IF;
  UPDATE login_email_aliases SET status='pending_approval', code_hash=NULL, code_expires_at=NULL,
    verified_at=now(), verification_method='mailbox_code', updated_at=now() WHERE id=_alias_id;
  INSERT INTO login_alias_events(alias_id,user_id,event,actor) VALUES (_alias_id,_user_id,'verified',_user_id);
  RETURN true;
END $$;

-- Explicit personal assignment by a different admin. Never grants or changes roles.
CREATE OR REPLACE FUNCTION public.login_alias_approve(_actor uuid, _alias_id uuid, _note text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r login_email_aliases;
BEGIN
  IF NOT has_role(_actor,'admin') OR coalesce(length(btrim(_note)),0) < 3 THEN RAISE EXCEPTION 'not_allowed'; END IF;
  SELECT * INTO r FROM login_email_aliases WHERE id=_alias_id FOR UPDATE;
  IF NOT FOUND OR r.status<>'pending_approval' OR r.user_id=_actor THEN RAISE EXCEPTION 'not_allowed'; END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email)=r.email AND deleted_at IS NULL) THEN RAISE EXCEPTION 'conflict'; END IF;
  UPDATE login_email_aliases SET status='active', approved_by=_actor, approved_at=now(), decision_note=_note, updated_at=now() WHERE id=_alias_id;
  INSERT INTO login_alias_events(alias_id,user_id,event,actor,detail) VALUES (_alias_id,r.user_id,'approved',_actor,jsonb_build_object('kind',r.kind));
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.login_alias_revoke(_actor uuid, _alias_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r login_email_aliases;
BEGIN
  SELECT * INTO r FROM login_email_aliases WHERE id=_alias_id FOR UPDATE;
  IF NOT FOUND OR r.status='revoked' OR NOT (r.user_id=_actor OR has_role(_actor,'admin')) THEN RETURN false; END IF;
  UPDATE login_email_aliases SET status='revoked', revoked_by=_actor, revoked_at=now(), code_hash=NULL, updated_at=now() WHERE id=_alias_id;
  INSERT INTO login_alias_events(alias_id,user_id,event,actor) VALUES (_alias_id,r.user_id,'revoked',_actor);
  RETURN true;
END $$;

-- Sign-in resolution. is_alias is true for any non-revoked alias so magic link,
-- signup and recovery can refuse it; user_id only when active and within limits.
CREATE OR REPLACE FUNCTION public.login_alias_resolve(_email text, _client_key text)
RETURNS TABLE(is_alias boolean, user_id uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e text := lower(btrim(_email)); r login_email_aliases;
BEGIN
  IF NOT login_aliases_on() THEN RETURN QUERY SELECT false, NULL::uuid; RETURN; END IF;
  SELECT * INTO r FROM login_email_aliases a WHERE a.email=e AND a.status<>'revoked';
  IF NOT FOUND THEN RETURN QUERY SELECT false, NULL::uuid; RETURN; END IF;
  IF r.status<>'active'
     OR NOT login_alias_rate_ok('mail:'||e, 10, interval '15 minutes')
     OR NOT login_alias_rate_ok('client:'||coalesce(_client_key,'-'), 30, interval '15 minutes')
     OR NOT EXISTS (SELECT 1 FROM auth.users u WHERE u.id=r.user_id AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until < now())) THEN
    RETURN QUERY SELECT true, NULL::uuid; RETURN;
  END IF;
  RETURN QUERY SELECT true, r.user_id;
END $$;

DO $$ DECLARE f text; BEGIN
  FOREACH f IN ARRAY ARRAY['login_alias_rate_ok(text,int,interval)','login_alias_request(uuid,text,text)','login_alias_admin_request(uuid,uuid,text,text)',
    'login_alias_verify(uuid,uuid,text)','login_alias_approve(uuid,uuid,text)','login_alias_revoke(uuid,uuid)','login_alias_resolve(text,text)'] LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION public.%s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION public.%s TO service_role', f);
  END LOOP; END $$;
