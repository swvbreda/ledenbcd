-- One-person decision (Simone, 30 Nov 2026): Joachim Helms keeps ONE personal account.
-- Canonical (used, member-linked, board-recognised): ae9efe09-… joahelms@gmail.com
-- Retired (admin role, never signed in, holds history):  86ba346a-… joachim@coffeeshopbond.nl
-- Effect: canonical gets admin; joachim@coffeeshopbond.nl becomes an active personal
-- alias of canonical; functional assignments move; historical created_by/updated_by
-- rows stay on the retired UUID; retired keeps NO role. Idempotent; rollback: 11_.
-- Requires 01_schema.sql. Run in one transaction.
BEGIN;
DO $$
DECLARE
  canon uuid := 'ae9efe09-17ea-48cf-946d-de801d591459';
  old   uuid := '86ba346a-1bce-4880-bd1a-d9a971ecc8cb';
  alias text := 'joachim@coffeeshopbond.nl';
  snap jsonb;
BEGIN
  IF EXISTS (SELECT 1 FROM identity_consolidations WHERE decision_key='joachim-helms-2026-11-30' AND status='applied') THEN
    RAISE NOTICE 'already applied'; RETURN;
  END IF;
  -- Immutable identity guards: exact UUID + exact confirmed email, both present.
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id=canon AND lower(email)='joahelms@gmail.com' AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL)
  OR NOT EXISTS (SELECT 1 FROM auth.users WHERE id=old AND email_confirmed_at IS NOT NULL
                 AND (lower(email)=alias OR lower(email) LIKE 'retired+%@invalid.local')) THEN
    RAISE EXCEPTION 'identity guard failed';
  END IF;
  IF EXISTS (SELECT 1 FROM login_email_aliases WHERE email=alias AND status<>'revoked' AND user_id<>canon) THEN
    RAISE EXCEPTION 'alias conflict';
  END IF;

  snap := jsonb_build_object(
    'old_roles', (SELECT coalesce(jsonb_agg(role),'[]') FROM user_roles WHERE user_id=old),
    'canon_roles', (SELECT coalesce(jsonb_agg(role),'[]') FROM user_roles WHERE user_id=canon),
    'assignees', (SELECT coalesce(jsonb_agg(action_id),'[]') FROM board_minutes_action_assignees WHERE user_id=old),
    'board_links', (SELECT coalesce(jsonb_agg(jsonb_build_object('action_id',action_id,'board_member_id',board_member_id)),'[]') FROM board_minutes_action_board_members WHERE user_id=old),
    'participants', (SELECT coalesce(jsonb_agg(project_id),'[]') FROM internal_project_participants WHERE user_id=old));

  -- Explicit role decision: canonical becomes admin (existing user role kept).
  INSERT INTO user_roles(user_id,role) VALUES (canon,'admin') ON CONFLICT (user_id,role) DO NOTHING;

  -- Functional (non-historical) assignments move to the canonical identity.
  INSERT INTO board_minutes_action_assignees(action_id,user_id)
    SELECT action_id, canon FROM board_minutes_action_assignees WHERE user_id=old ON CONFLICT DO NOTHING;
  DELETE FROM board_minutes_action_assignees WHERE user_id=old;
  UPDATE board_minutes_action_board_members SET user_id=canon WHERE user_id=old;
  INSERT INTO internal_project_participants(project_id,user_id,added_by)
    SELECT project_id, canon, added_by FROM internal_project_participants WHERE user_id=old ON CONFLICT DO NOTHING;
  DELETE FROM internal_project_participants WHERE user_id=old;

  -- No second active identity: the retired UUID keeps no rights.
  DELETE FROM user_roles WHERE user_id=old;

  INSERT INTO login_email_aliases(user_id,email,kind,status,verified_at,verification_method,approved_at,decision_note,created_by)
  VALUES (canon,alias,'personal','active',now(),'existing_confirmed_auth_email_of_retired_account',now(),
          'Besluit Simone 30-11-2026: één persoonlijk account Joachim Helms met beheerrechten', NULL)
  ON CONFLICT (email) WHERE status <> 'revoked' DO NOTHING;

  INSERT INTO identity_consolidations(decision_key,canonical_user_id,retired_user_id,decision_note,snapshot)
  VALUES ('joachim-helms-2026-11-30',canon,old,'Besluit Simone 30-11-2026; rol admin naar persoonlijk account',snap)
  ON CONFLICT (decision_key) DO UPDATE SET status='applied', snapshot=EXCLUDED.snapshot, applied_at=now(), rolled_back_at=NULL;
  INSERT INTO login_alias_events(user_id,event,detail) VALUES (canon,'consolidated',jsonb_build_object('retired',old));
END $$;
COMMIT;
