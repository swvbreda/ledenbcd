ALTER TABLE public.identity_consolidations ADD COLUMN IF NOT EXISTS execution_phase text NOT NULL DEFAULT 'complete';
ALTER TABLE public.identity_consolidations ADD COLUMN IF NOT EXISTS audit_method text NOT NULL DEFAULT 'legacy';
ALTER TABLE public.identity_consolidations ADD COLUMN IF NOT EXISTS auth_archived_at timestamptz;
CREATE OR REPLACE FUNCTION public.board_consolidation_pairs()
RETURNS TABLE(decision_key text, canonical_id uuid, source_id uuid, primary_email text, alias_email text, member_id int, board_id uuid, person_name text)
LANGUAGE sql IMMUTABLE SET search_path='' AS $$ VALUES
 ('board-bernard-2026-11-30','15adafb2-cb6a-4212-8604-68d27814ba59'::uuid,'c12897fa-2b62-4796-addf-45870e8a33d5'::uuid,'bernard@coffeeshopbond.nl','info@coffeeshop-relax.nl',8,'5961145a-79f6-48fd-beb2-35ce7e0774b7'::uuid,'Bernard van Nierop'),
 ('board-dorine-2026-11-30','0646db6f-86f0-4fef-89ab-10f069782bc7'::uuid,'fb4bed57-445c-45d0-86a1-c4f1b0394b43'::uuid,'dorine@coffeeshopbond.nl','dorine@vanhamholding.com',21,'43b489fc-136c-4288-a2c1-f265e2865215'::uuid,'Dorine Buchener'),
 ('board-stef-2026-11-30','c10ee30e-c82e-47e5-8c81-ab97eb2fd69a'::uuid,'5d06a536-dae8-4dc3-bbf4-1a2e0e3e629b'::uuid,'stef@coffeeshopbond.nl','stef@thepink.nl',14,'5aaa5c21-3add-42ff-a4c2-dd3d9bf8cabd'::uuid,'Stef Couwenberg') $$;
REVOKE ALL ON FUNCTION public.board_consolidation_pairs() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.board_consolidation_pairs() TO service_role;
CREATE OR REPLACE FUNCTION public.identity_is_retired(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM public.identity_consolidations WHERE retired_user_id=_uid AND status='applied') $$;
REVOKE ALL ON FUNCTION public.identity_is_retired(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.identity_is_retired(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.contact_access_check() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NOT NULL AND (EXISTS(SELECT 1 FROM public.account_access_revocations WHERE user_id=auth.uid()) OR public.identity_is_retired(auth.uid()))
 THEN RAISE EXCEPTION 'Toegang tot dit account is ingetrokken.' USING ERRCODE='42501'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.contact_account_active() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT NOT EXISTS(SELECT 1 FROM public.account_access_revocations WHERE user_id=auth.uid()) AND NOT public.identity_is_retired(auth.uid()) $$;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT NOT public.identity_is_retired(_user_id) AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE OR REPLACE FUNCTION public.is_board_member(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT NOT public.identity_is_retired(_user_id) AND EXISTS(SELECT 1 FROM public.board_members b JOIN public.member_profiles p ON p.user_id=_user_id WHERE b.lid_id=p.member_id OR p.member_id=ANY(coalesce(b.lid_ids,'{}'::int[]))) $$;
CREATE OR REPLACE FUNCTION public.contact_revoked_link_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.account_access_revocations WHERE user_id=NEW.user_id) OR public.identity_is_retired(NEW.user_id)
 THEN RAISE EXCEPTION 'Dit account heeft ingetrokken toegang.' USING ERRCODE='42501'; END IF; RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.board_consolidation_prepare(_decision text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p record; c public.identity_consolidations; snap jsonb; x record; n int; contacts int;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext('board_consolidation'));
 SELECT * INTO p FROM public.board_consolidation_pairs() WHERE decision_key=_decision;
 IF NOT FOUND THEN RAISE EXCEPTION 'unapproved_pair'; END IF;
 SELECT * INTO c FROM public.identity_consolidations WHERE decision_key=_decision FOR UPDATE;
 IF FOUND THEN
  IF c.status='applied' AND c.canonical_user_id=p.canonical_id AND c.retired_user_id=p.source_id THEN RETURN c.execution_phase; END IF;
  RAISE EXCEPTION 'previous_operation_requires_review';
 END IF;
 LOCK TABLE auth.users IN SHARE MODE;
 LOCK TABLE public.board_members,public.members_data,public.member_edits IN SHARE MODE;
 LOCK TABLE public.member_profiles,public.user_roles,public.login_email_aliases IN SHARE ROW EXCLUSIVE MODE;
 IF NOT public.login_aliases_on() OR NOT public.has_role(p.canonical_id,'admin') OR public.identity_is_retired(p.canonical_id)
 OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p.canonical_id AND lower(email)=p.primary_email AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL AND (banned_until IS NULL OR banned_until<now()) AND encrypted_password<>'')
 OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p.source_id AND lower(email)=p.alias_email AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL AND (banned_until IS NULL OR banned_until<now()))
 THEN RAISE EXCEPTION 'identity_guard'; END IF;
 IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p.source_id AND role<>'user') THEN RAISE EXCEPTION 'unexpected_source_roles'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.board_members WHERE id=p.board_id AND type='bestuurslid' AND lower(bond_email)=p.primary_email AND (lid_id=p.member_id OR p.member_id=ANY(coalesce(lid_ids,'{}'::int[]))))
 THEN RAISE EXCEPTION 'board_guard'; END IF;
 SELECT count(*) INTO contacts FROM public.members_data m LEFT JOIN public.member_edits e ON e.member_id=m.id
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof((m.data||coalesce(e.data,'{}'::jsonb))->'contacten')='array' THEN (m.data||coalesce(e.data,'{}'::jsonb))->'contacten' ELSE '[]'::jsonb END) t
 WHERE lower(btrim(t->>'email'))=p.alias_email;
 IF contacts<>1 OR NOT EXISTS(SELECT 1 FROM public.members_data m LEFT JOIN public.member_edits e ON e.member_id=m.id
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof((m.data||coalesce(e.data,'{}'::jsonb))->'contacten')='array' THEN (m.data||coalesce(e.data,'{}'::jsonb))->'contacten' ELSE '[]'::jsonb END)t
 WHERE m.id=p.member_id AND lower(btrim(t->>'email'))=p.alias_email AND btrim(t->>'naam')=p.person_name)
 THEN RAISE EXCEPTION 'contact_guard'; END IF;
 IF (SELECT count(*) FROM public.member_profiles WHERE user_id=p.source_id AND member_id=p.member_id)<>1
 OR EXISTS(SELECT 1 FROM public.member_profiles WHERE user_id=p.canonical_id)
 THEN RAISE EXCEPTION 'profile_conflict'; END IF;
 IF EXISTS(SELECT 1 FROM auth.users WHERE lower(email)=p.alias_email AND id<>p.source_id AND deleted_at IS NULL)
 OR EXISTS(SELECT 1 FROM public.login_email_aliases WHERE status<>'revoked' AND (email=p.primary_email OR email=p.alias_email OR user_id=p.source_id))
 THEN RAISE EXCEPTION 'alias_conflict'; END IF;
 FOR x IN SELECT a.attrelid::regclass AS rel,a.attname AS col FROM pg_catalog.pg_attribute a
 JOIN pg_catalog.pg_class t ON t.oid=a.attrelid JOIN pg_catalog.pg_namespace ns ON ns.oid=t.relnamespace
 WHERE ns.nspname='public' AND t.relkind='r' AND a.atttypid='uuid'::regtype AND a.attnum>0 AND NOT a.attisdropped
 AND t.relname NOT IN ('member_profiles','user_roles','survey_completions') LOOP
  EXECUTE format('SELECT count(*) FROM (SELECT 1 FROM %s WHERE %I=$1 LIMIT 1) matched',x.rel,x.col) INTO n USING p.source_id;
  IF n>0 THEN RAISE EXCEPTION 'unreviewed_link: %.%',x.rel,x.col; END IF;
 END LOOP;
 FOR x IN SELECT a.attrelid::regclass AS rel,a.attname AS col FROM pg_catalog.pg_attribute a
 JOIN pg_catalog.pg_class t ON t.oid=a.attrelid JOIN pg_catalog.pg_namespace ns ON ns.oid=t.relnamespace
 WHERE ns.nspname='public' AND t.relkind='r' AND a.atttypid IN ('jsonb'::regtype,'uuid[]'::regtype,'text[]'::regtype) AND a.attnum>0 AND NOT a.attisdropped LOOP
  EXECUTE format('SELECT count(*) FROM (SELECT 1 FROM %s WHERE %I::text LIKE $1 LIMIT 1) matched',x.rel,x.col) INTO n USING '%'||p.source_id::text||'%';
  IF n>0 THEN RAISE EXCEPTION 'unreviewed_embedded_link: %.%',x.rel,x.col; END IF;
 END LOOP;
 snap:=jsonb_build_object('profile',(SELECT to_jsonb(mp) FROM public.member_profiles mp WHERE user_id=p.source_id),
 'source_roles',(SELECT coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) FROM public.user_roles r WHERE user_id=p.source_id),
 'canonical_roles',(SELECT coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) FROM public.user_roles r WHERE user_id=p.canonical_id),
 'source_email',p.alias_email,'canonical_email',p.primary_email,'board_id',p.board_id,'member_id',p.member_id,'person_name',p.person_name,
 'history',(SELECT coalesce(jsonb_agg(to_jsonb(sc)),'[]'::jsonb) FROM public.survey_completions sc WHERE user_id=p.source_id),
 'canonical_auth',(SELECT jsonb_build_object('confirmed_at',email_confirmed_at,'banned_until',banned_until,'has_password',encrypted_password<>'') FROM auth.users WHERE id=p.canonical_id),
 'source_auth',(SELECT jsonb_build_object('confirmed_at',email_confirmed_at,'banned_until',banned_until,'has_password',encrypted_password<>'') FROM auth.users WHERE id=p.source_id),
 'canonical_mfa',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'type',factor_type,'status',status)),'[]'::jsonb) FROM auth.mfa_factors WHERE user_id=p.canonical_id),
 'source_mfa',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'type',factor_type,'status',status)),'[]'::jsonb) FROM auth.mfa_factors WHERE user_id=p.source_id),
 'source_session_count',(SELECT count(*) FROM auth.sessions WHERE user_id=p.source_id));
 INSERT INTO public.identity_consolidations(decision_key,canonical_user_id,retired_user_id,decision_note,snapshot,execution_phase,audit_method)
 VALUES(_decision,p.canonical_id,p.source_id,'Expliciet besluit voorzitter/Simone 30-11-2026: behouden bestuursaccount; uitvoering via projectdatamigratie, geen beheerder nagebootst.',snap,'prepared','migration');
 UPDATE public.member_profiles SET user_id=p.canonical_id WHERE user_id=p.source_id;
 INSERT INTO public.login_email_aliases(user_id,email,kind,status,verification_method,decision_note)
 VALUES(p.canonical_id,p.alias_email,'personal','pending_approval','migration_assignment','Goedgekeurde persoonsconsolidatie; wacht op gecontroleerde Auth-archivering.');
 INSERT INTO public.login_alias_events(user_id,event,detail) VALUES(p.canonical_id,'consolidation_prepared',jsonb_build_object('decision',_decision,'source',p.source_id,'method','migration'));
 RETURN 'prepared';
END $$;
REVOKE ALL ON FUNCTION public.board_consolidation_prepare(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.board_consolidation_prepare(text) TO service_role;
CREATE OR REPLACE FUNCTION public.board_consolidation_finish(_decision text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p record; c public.identity_consolidations;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext('board_consolidation'));
 SELECT * INTO p FROM public.board_consolidation_pairs() WHERE decision_key=_decision;
 IF NOT FOUND THEN RAISE EXCEPTION 'unapproved_pair'; END IF;
 SELECT * INTO c FROM public.identity_consolidations WHERE decision_key=_decision AND status='applied' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'not_prepared'; END IF;
 IF c.execution_phase='complete' THEN RETURN 'complete'; END IF;
 LOCK TABLE auth.users IN SHARE MODE;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p.source_id AND email='retired+'||p.source_id::text||'@invalid.local' AND banned_until>now() AND deleted_at IS NULL)
 OR EXISTS(SELECT 1 FROM auth.sessions WHERE user_id=p.source_id)
 OR EXISTS(SELECT 1 FROM auth.refresh_tokens WHERE user_id=p.source_id::text AND NOT revoked)
 THEN RAISE EXCEPTION 'auth_archive_incomplete'; END IF;
 IF NOT public.has_role(p.canonical_id,'admin') OR public.has_role(p.source_id,'admin') OR public.is_board_member(p.source_id)
 OR NOT EXISTS(SELECT 1 FROM public.member_profiles WHERE user_id=p.canonical_id AND member_id=p.member_id)
 OR EXISTS(SELECT 1 FROM auth.users WHERE lower(email)=p.alias_email AND deleted_at IS NULL)
 OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p.canonical_id AND email=p.primary_email AND email_confirmed_at=(c.snapshot->'canonical_auth'->>'confirmed_at')::timestamptz AND banned_until IS NOT DISTINCT FROM (c.snapshot->'canonical_auth'->>'banned_until')::timestamptz)
 THEN RAISE EXCEPTION 'postcondition_failed'; END IF;
 IF (SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'type',factor_type,'status',status) ORDER BY id),'[]'::jsonb) FROM auth.mfa_factors WHERE user_id=p.canonical_id)
 <> (SELECT coalesce(jsonb_agg(v ORDER BY v->>'id'),'[]'::jsonb) FROM jsonb_array_elements(c.snapshot->'canonical_mfa')v)
 THEN RAISE EXCEPTION 'canonical_mfa_changed'; END IF;
 UPDATE public.login_email_aliases SET status='active',code_hash=NULL,code_expires_at=NULL,code_attempts=0,verified_at=NULL,approved_at=now(),updated_at=now(),decision_note='Goedgekeurde toewijzing via projectdatamigratie; uitsluitend inlognaam bij behouden wachtwoord/MFA.'
 WHERE user_id=p.canonical_id AND email=p.alias_email AND status='pending_approval' AND verification_method='migration_assignment';
 IF NOT FOUND THEN RAISE EXCEPTION 'alias_guard'; END IF;
 UPDATE public.identity_consolidations SET execution_phase='complete',auth_archived_at=now() WHERE id=c.id;
 INSERT INTO public.login_alias_events(user_id,event,detail) VALUES(p.canonical_id,'consolidation_completed',jsonb_build_object('decision',_decision,'source',p.source_id,'method','migration','auth_method','supported_admin_password_rotation_ban_email'));
 RETURN 'complete';
END $$;
REVOKE ALL ON FUNCTION public.board_consolidation_finish(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.board_consolidation_finish(text) TO service_role;
CREATE OR REPLACE FUNCTION public.identity_survey_completions(_survey uuid DEFAULT NULL)
RETURNS TABLE(id uuid,survey_id uuid,location_name text,user_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT s.id,s.survey_id,s.location_name,s.user_id FROM public.survey_completions s
 WHERE auth.uid() IS NOT NULL AND public.contact_account_active() AND (_survey IS NULL OR s.survey_id=_survey)
 AND (s.user_id=auth.uid() OR EXISTS(SELECT 1 FROM public.identity_consolidations c WHERE c.canonical_user_id=auth.uid() AND c.retired_user_id=s.user_id AND c.status='applied' AND c.execution_phase='complete')) $$;
REVOKE ALL ON FUNCTION public.identity_survey_completions(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.identity_survey_completions(uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.login_alias_resolve(_email text, _client_key text)
RETURNS TABLE(is_alias boolean,user_id uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path='public' AS $$
DECLARE e text:=lower(btrim(_email)); r login_email_aliases;
BEGIN
 IF NOT login_aliases_on() THEN RETURN QUERY SELECT false,NULL::uuid; RETURN; END IF;
 SELECT * INTO r FROM login_email_aliases a WHERE a.email=e AND
 (a.status<>'revoked' OR (a.verification_method='migration_assignment' AND EXISTS(SELECT 1 FROM identity_consolidations c WHERE c.canonical_user_id=a.user_id AND c.snapshot->>'source_email'=e AND c.status='applied')))
 ORDER BY a.created_at DESC LIMIT 1;
 IF NOT FOUND THEN RETURN QUERY SELECT false,NULL::uuid; RETURN; END IF;
 IF r.status<>'active' OR NOT login_alias_rate_ok('mail:'||e,10,interval '15 minutes') OR NOT login_alias_rate_ok('client:'||coalesce(_client_key,'-'),30,interval '15 minutes')
 OR NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=r.user_id AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until<now())) OR identity_is_retired(r.user_id)
 THEN RETURN QUERY SELECT true,NULL::uuid; RETURN; END IF;
 RETURN QUERY SELECT true,r.user_id;
END $$;
CREATE OR REPLACE FUNCTION public.board_consolidation_rollback(_decision text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p record; c public.identity_consolidations;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext('board_consolidation'));
 SELECT * INTO p FROM public.board_consolidation_pairs() WHERE decision_key=_decision;
 IF NOT FOUND THEN RAISE EXCEPTION 'unapproved_pair'; END IF;
 SELECT * INTO c FROM public.identity_consolidations WHERE decision_key=_decision FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'not_prepared'; END IF;
 IF c.status='rolled_back' THEN RETURN 'rolled_back'; END IF;
 LOCK TABLE public.member_profiles,public.login_email_aliases IN SHARE ROW EXCLUSIVE MODE;
 IF NOT EXISTS(SELECT 1 FROM public.member_profiles WHERE id=(c.snapshot->'profile'->>'id')::uuid AND user_id=p.canonical_id AND member_id=p.member_id)
 OR EXISTS(SELECT 1 FROM public.member_profiles WHERE user_id=p.source_id)
 OR (SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.id),'[]'::jsonb) FROM public.user_roles r WHERE user_id=p.canonical_id)
 <> (SELECT coalesce(jsonb_agg(v ORDER BY v->>'id'),'[]'::jsonb) FROM jsonb_array_elements(c.snapshot->'canonical_roles')v)
 THEN RAISE EXCEPTION 'rollback_data_changed_requires_review'; END IF;
 IF c.execution_phase='complete' AND NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p.source_id AND email=p.alias_email AND banned_until>now())
 THEN RAISE EXCEPTION 'restore_source_email_while_banned_first'; END IF;
 UPDATE public.identity_consolidations SET status='rolled_back',execution_phase='rolled_back',rolled_back_at=now() WHERE id=c.id;
 UPDATE public.member_profiles SET user_id=p.source_id WHERE id=(c.snapshot->'profile'->>'id')::uuid;
 UPDATE public.login_email_aliases SET status='revoked',revoked_at=now(),code_hash=NULL,code_expires_at=NULL,updated_at=now() WHERE user_id=p.canonical_id AND email=p.alias_email AND status<>'revoked';
 INSERT INTO public.login_alias_events(user_id,event,detail) VALUES(p.canonical_id,'consolidation_rolled_back',jsonb_build_object('decision',_decision,'source',p.source_id,'method','migration','source_password_reset_required',true));
 RETURN 'rolled_back';
END $$;
REVOKE ALL ON FUNCTION public.board_consolidation_rollback(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.board_consolidation_rollback(text) TO service_role;