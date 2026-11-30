-- Fixed allowlist: which managed department address may be linked directly to which person (by primary login email).
CREATE TABLE public.login_alias_designations (
  alias_email text PRIMARY KEY CHECK (alias_email = lower(btrim(alias_email)) AND alias_email LIKE '%@coffeeshopbond.nl'),
  person_email text NOT NULL CHECK (person_email = lower(btrim(person_email))),
  person_label text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.login_alias_designations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.login_alias_designations FROM anon, authenticated;
GRANT ALL ON public.login_alias_designations TO service_role;

INSERT INTO public.login_alias_designations(alias_email, person_email, person_label) VALUES
 ('denhaag@coffeeshopbond.nl','cj37@live.nl','Carmelita Janisigh'),
 ('rotterdam@coffeeshopbond.nl','wouters.michel@gmail.com','Michel Wouters'),
 ('arnhem@coffeeshopbond.nl','info@luckylukearnhem.com','Hannes Poppinghaus'),
 ('hilversum@coffeeshopbond.nl','abdelhakbazzahi@hotmail.com','Abdel'),
 ('amsterdam@coffeeshopbond.nl','joahelms@gmail.com','Joachim Helms'),
 ('enschede@coffeeshopbond.nl','fmailmix@gmail.com','Tugrulhan Akca')
ON CONFLICT (alias_email) DO NOTHING;

-- Admin assignment: actor comes from the verified session server-side; atomic and idempotent.
CREATE OR REPLACE FUNCTION public.login_alias_admin_link(_actor uuid, _alias_email text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE e text := lower(btrim(_alias_email)); d login_alias_designations; uid uuid; n int; r login_email_aliases;
BEGIN
  IF NOT login_aliases_on() OR _actor IS NULL OR NOT has_role(_actor,'admin') THEN RAISE EXCEPTION 'not_allowed'; END IF;
  SELECT * INTO d FROM login_alias_designations WHERE alias_email=e;
  IF NOT FOUND THEN RAISE EXCEPTION 'not_allowed'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('login_alias:'||e));
  SELECT count(*), min(id::text)::uuid INTO n, uid FROM auth.users
   WHERE lower(email)=d.person_email AND deleted_at IS NULL AND (banned_until IS NULL OR banned_until < now());
  IF n <> 1 THEN RAISE EXCEPTION 'no_account'; END IF;
  -- Conflicts: alias is someone's primary address, or the person's address is itself an alias.
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email)=e AND deleted_at IS NULL)
     OR EXISTS (SELECT 1 FROM login_email_aliases WHERE email=d.person_email AND status<>'revoked') THEN RAISE EXCEPTION 'conflict'; END IF;
  SELECT * INTO r FROM login_email_aliases WHERE email=e AND status<>'revoked' FOR UPDATE;
  IF FOUND AND r.user_id<>uid THEN RAISE EXCEPTION 'conflict'; END IF;
  IF FOUND AND r.status='active' THEN RETURN 'already_active'; END IF;
  IF FOUND THEN
    UPDATE login_email_aliases SET status='active', kind='shared_department', code_hash=NULL, code_expires_at=NULL, code_attempts=0,
      verified_at=NULL, verification_method='admin_assignment', approved_by=_actor, approved_at=now(),
      decision_note='Direct gekoppeld door beheerder (aangewezen afdelingsadres)', updated_at=now() WHERE id=r.id;
  ELSE
    INSERT INTO login_email_aliases(user_id,email,kind,status,verification_method,approved_by,approved_at,decision_note,created_by)
    VALUES (uid,e,'shared_department','active','admin_assignment',_actor,now(),'Direct gekoppeld door beheerder (aangewezen afdelingsadres)',_actor)
    RETURNING * INTO r;
  END IF;
  INSERT INTO login_alias_events(alias_id,user_id,event,actor,detail)
  VALUES (r.id,uid,'admin_assigned',_actor,jsonb_build_object('method','admin_assignment','designation',e));
  RETURN 'linked';
END $$;

CREATE OR REPLACE FUNCTION public.login_alias_designation_status()
RETURNS TABLE(alias_email text, person_label text, person_email text, has_account boolean, alias_status text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT d.alias_email, d.person_label, d.person_email,
    EXISTS (SELECT 1 FROM auth.users u WHERE lower(u.email)=d.person_email AND u.deleted_at IS NULL),
    (SELECT a.status FROM login_email_aliases a WHERE a.email=d.alias_email AND a.status<>'revoked')
  FROM login_alias_designations d ORDER BY d.alias_email $$;

REVOKE ALL ON FUNCTION public.login_alias_admin_link(uuid,text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.login_alias_designation_status() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.login_alias_admin_link(uuid,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.login_alias_designation_status() TO service_role;

-- Security finding: the switch is read server-side only (service role / definer function).
DROP POLICY IF EXISTS "read alias switch" ON public.login_alias_settings;