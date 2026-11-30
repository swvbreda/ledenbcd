-- Data rollback only. Never run Auth unban before this step.
-- Supported Auth Admin restores the original source email while still banned, then
-- this transaction restores the original profile and revokes the alias, then unban.
-- Retired password/session secrets are deliberately NOT backed up or resurrected.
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
