\set ON_ERROR_STOP 1
CREATE FUNCTION pg_temp.ok(c boolean, m text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF NOT c THEN RAISE EXCEPTION 'FAIL: %', m; END IF; RAISE NOTICE 'ok: %', m; END $$;
CREATE FUNCTION pg_temp.raises(q text, m text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN BEGIN EXECUTE q; EXCEPTION WHEN others THEN RAISE NOTICE 'ok: %', m; RETURN; END; RAISE EXCEPTION 'FAIL (no error): %', m; END $$;
\set B '''00000000-0000-0000-0000-0000000000b1'''
\set A1 '''00000000-0000-0000-0000-0000000000a1'''
\set A2 '''00000000-0000-0000-0000-0000000000a2'''
\set C '''00000000-0000-0000-0000-0000000000c1'''

SELECT pg_temp.ok((SELECT NOT is_alias FROM public.login_alias_resolve('x@example.test','k')), 'switch off by default');
UPDATE public.login_alias_settings SET enabled=true;
-- 1 ordinary member cannot request an alias
SELECT pg_temp.raises($q$SELECT * FROM public.login_alias_request('00000000-0000-0000-0000-0000000000c1','x@example.test','personal')$q$, 'ordinary member refused');
-- 2 alias equal to an existing auth account is a blocked conflict (no silent merge)
SELECT pg_temp.raises($q$SELECT * FROM public.login_alias_request('00000000-0000-0000-0000-0000000000b1','dubbel@example.test','personal')$q$, 'existing account address blocked');
-- 3 board member requests shared department address; code only to server
CREATE TEMP TABLE req AS SELECT * FROM public.login_alias_request(:B,'Afdeling@Example.test','shared_department');
SELECT pg_temp.ok((SELECT length(code)=6 FROM req), 'six digit code returned to server');
SELECT pg_temp.ok((SELECT email='afdeling@example.test' AND code_hash IS NOT NULL AND code_hash <> (SELECT code FROM req) FROM public.login_email_aliases WHERE id=(SELECT alias_id FROM req)), 'normalised, hash stored not code');
-- 4 unverified alias resolves as alias but grants no login
SELECT pg_temp.ok((SELECT is_alias AND user_id IS NULL FROM public.login_alias_resolve('afdeling@example.test','k1')), 'pending alias cannot sign in');
-- 5 wrong code counted, then 5-attempt lock
SELECT pg_temp.ok(NOT public.login_alias_verify(:B,(SELECT alias_id FROM req),'000000x'), 'wrong code refused');
SELECT pg_temp.ok(NOT public.login_alias_verify(:C,(SELECT alias_id FROM req),(SELECT code FROM req)), 'other user cannot verify');
SELECT pg_temp.ok(public.login_alias_verify(:B,(SELECT alias_id FROM req),(SELECT code FROM req)), 'owner verifies with mailbox code');
SELECT pg_temp.ok(NOT public.login_alias_verify(:B,(SELECT alias_id FROM req),(SELECT code FROM req)), 'code single use');
-- 6 verified but not approved still no login; owner/non-admin cannot approve
SELECT pg_temp.ok((SELECT user_id IS NULL FROM public.login_alias_resolve('afdeling@example.test','k1')), 'awaiting approval no login');
SELECT pg_temp.raises(format($q$SELECT public.login_alias_approve(%L,%L,'ok')$q$, :B, (SELECT alias_id FROM req)), 'non-admin approval refused');
SELECT pg_temp.ok(public.login_alias_approve(:A1,(SELECT alias_id FROM req),'Toegewezen aan bestuurder B'), 'admin approves personal assignment');
SELECT pg_temp.ok((SELECT user_id=:B::uuid FROM public.login_alias_resolve('afdeling@example.test','k1')), 'active alias resolves to the single owner UUID');
SELECT pg_temp.ok((SELECT count(*)=1 FROM public.user_roles WHERE user_id=:B::uuid), 'approval granted no role');
-- 7 brute-force limit per address
DO $$ BEGIN FOR i IN 1..12 LOOP PERFORM public.login_alias_resolve('afdeling@example.test','k'||i); END LOOP; END $$;
SELECT pg_temp.ok((SELECT is_alias AND user_id IS NULL FROM public.login_alias_resolve('afdeling@example.test','fresh')), 'rate limited after repeated attempts');
DELETE FROM public.login_alias_attempts;
-- 8 revocation by owner ends alias login, history kept
SELECT pg_temp.ok(public.login_alias_revoke(:B,(SELECT alias_id FROM req)), 'owner revokes');
SELECT pg_temp.ok((SELECT NOT is_alias FROM public.login_alias_resolve('afdeling@example.test','k')), 'revoked alias no longer resolves');
SELECT pg_temp.ok((SELECT count(*)>=4 FROM public.login_alias_events WHERE alias_id=(SELECT alias_id FROM req)), 'events retained');
-- 9 self-approval by an admin is refused
CREATE TEMP TABLE req2 AS SELECT * FROM public.login_alias_request(:A1,'a1-tweede@example.test','personal');
SELECT public.login_alias_verify(:A1,(SELECT alias_id FROM req2),(SELECT code FROM req2));
SELECT pg_temp.raises(format($q$SELECT public.login_alias_approve(%L,%L,'zelf')$q$, :A1, (SELECT alias_id FROM req2)), 'self approval refused');
-- 10 admin designates a spokesperson (ordinary user) explicitly
CREATE TEMP TABLE req3 AS SELECT * FROM public.login_alias_admin_request(:A1,:C,'woordvoerder@example.test','personal');
SELECT public.login_alias_verify(:C,(SELECT alias_id FROM req3),(SELECT code FROM req3));
SELECT pg_temp.ok(public.login_alias_approve(:A2,(SELECT alias_id FROM req3),'Aangewezen lokale woordvoerder'), 'designated spokesperson approved by second admin');
-- 11 permissions: authenticated cannot call RPCs or read code hashes
SET ROLE authenticated;
SELECT pg_temp.raises($q$SELECT * FROM public.login_alias_resolve('x','y')$q$, 'authenticated cannot resolve');
SELECT pg_temp.raises($q$SELECT code_hash FROM public.login_email_aliases$q$, 'code hash column hidden');
SET request.uid = '00000000-0000-0000-0000-0000000000c1';
SELECT pg_temp.ok((SELECT count(*)=1 FROM public.login_email_aliases), 'user sees only own alias');
RESET ROLE;

-- 12 Joachim consolidation: apply twice (idempotent), check, roll back, re-apply
\i supabase/rollout/login_aliases/10_joachim_helms_consolidation.sql
\i supabase/rollout/login_aliases/10_joachim_helms_consolidation.sql
SELECT pg_temp.ok((SELECT array_agg(role::text ORDER BY role::text)='{admin,user}' FROM public.user_roles WHERE user_id='ae9efe09-17ea-48cf-946d-de801d591459'), 'canonical has admin+user');
SELECT pg_temp.ok(NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id='86ba346a-1bce-4880-bd1a-d9a971ecc8cb'), 'retired keeps no role');
SELECT pg_temp.ok((SELECT user_id='ae9efe09-17ea-48cf-946d-de801d591459'::uuid FROM public.login_alias_resolve('joachim@coffeeshopbond.nl','j')), 'business address signs into canonical');
SELECT pg_temp.ok(EXISTS(SELECT 1 FROM public.board_minutes_action_assignees WHERE user_id='ae9efe09-17ea-48cf-946d-de801d591459')
  AND EXISTS(SELECT 1 FROM public.board_minutes_action_board_members WHERE user_id='ae9efe09-17ea-48cf-946d-de801d591459')
  AND EXISTS(SELECT 1 FROM public.internal_project_participants WHERE user_id='ae9efe09-17ea-48cf-946d-de801d591459'), 'functional assignments moved');
SELECT pg_temp.ok(EXISTS(SELECT 1 FROM public.member_notes WHERE created_by='86ba346a-1bce-4880-bd1a-d9a971ecc8cb'), 'history untouched');
SELECT pg_temp.ok((SELECT count(*)=1 FROM public.login_email_aliases WHERE email='joachim@coffeeshopbond.nl'), 'single alias after double run');
\i supabase/rollout/login_aliases/11_joachim_helms_rollback.sql
SELECT pg_temp.ok((SELECT array_agg(role::text)='{admin}' FROM public.user_roles WHERE user_id='86ba346a-1bce-4880-bd1a-d9a971ecc8cb')
  AND (SELECT array_agg(role::text)='{user}' FROM public.user_roles WHERE user_id='ae9efe09-17ea-48cf-946d-de801d591459'), 'rollback restores roles');
SELECT pg_temp.ok(EXISTS(SELECT 1 FROM public.board_minutes_action_assignees WHERE user_id='86ba346a-1bce-4880-bd1a-d9a971ecc8cb')
  AND EXISTS(SELECT 1 FROM public.internal_project_participants WHERE user_id='86ba346a-1bce-4880-bd1a-d9a971ecc8cb'), 'rollback restores assignments');
SELECT pg_temp.ok((SELECT NOT is_alias FROM public.login_alias_resolve('joachim@coffeeshopbond.nl','j')), 'rollback disables alias');
\i supabase/rollout/login_aliases/10_joachim_helms_consolidation.sql
SELECT pg_temp.ok((SELECT user_id='ae9efe09-17ea-48cf-946d-de801d591459'::uuid FROM public.login_alias_resolve('joachim@coffeeshopbond.nl','j2')), 're-apply after rollback works');
-- guard: wrong email on canonical refuses
UPDATE public.identity_consolidations SET status='rolled_back';
UPDATE auth.users SET email='iemand@example.test' WHERE id='ae9efe09-17ea-48cf-946d-de801d591459';
\set ON_ERROR_STOP 0
\i supabase/rollout/login_aliases/10_joachim_helms_consolidation.sql
\set ON_ERROR_STOP 1
SELECT pg_temp.ok((SELECT status='rolled_back' FROM public.identity_consolidations), 'identity guard blocks mismatched account');
UPDATE public.login_alias_settings SET enabled=false;
SELECT pg_temp.ok((SELECT NOT is_alias FROM public.login_alias_resolve('joachim@coffeeshopbond.nl','k')), 'switch off disables aliases');
SELECT 'ALL LOGIN ALIAS CHECKS PASSED';
