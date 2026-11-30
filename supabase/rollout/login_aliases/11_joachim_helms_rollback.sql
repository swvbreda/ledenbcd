-- Restores the exact pre-consolidation state from the stored snapshot. Idempotent.
BEGIN;
DO $$
DECLARE c identity_consolidations; canon uuid; old uuid; x jsonb;
BEGIN
  SELECT * INTO c FROM identity_consolidations WHERE decision_key='joachim-helms-2026-11-30' AND status='applied' FOR UPDATE;
  IF NOT FOUND THEN RAISE NOTICE 'nothing to roll back'; RETURN; END IF;
  canon := c.canonical_user_id; old := c.retired_user_id;
  INSERT INTO user_roles(user_id,role) SELECT old, r::text::app_role FROM jsonb_array_elements_text(c.snapshot->'old_roles') r ON CONFLICT DO NOTHING;
  DELETE FROM user_roles WHERE user_id=canon AND role::text NOT IN (SELECT jsonb_array_elements_text(c.snapshot->'canon_roles'));
  FOR x IN SELECT * FROM jsonb_array_elements(c.snapshot->'assignees') LOOP
    INSERT INTO board_minutes_action_assignees(action_id,user_id) VALUES ((x#>>'{}')::uuid, old) ON CONFLICT DO NOTHING;
    DELETE FROM board_minutes_action_assignees WHERE action_id=(x#>>'{}')::uuid AND user_id=canon;
  END LOOP;
  FOR x IN SELECT * FROM jsonb_array_elements(c.snapshot->'board_links') LOOP
    UPDATE board_minutes_action_board_members SET user_id=old WHERE action_id=(x->>'action_id')::uuid AND board_member_id=(x->>'board_member_id')::uuid;
  END LOOP;
  FOR x IN SELECT * FROM jsonb_array_elements(c.snapshot->'participants') LOOP
    UPDATE internal_project_participants SET user_id=old WHERE project_id=(x#>>'{}')::uuid AND user_id=canon;
  END LOOP;
  UPDATE login_email_aliases SET status='revoked', revoked_at=now(), updated_at=now()
   WHERE user_id=canon AND email='joachim@coffeeshopbond.nl' AND status<>'revoked';
  UPDATE identity_consolidations SET status='rolled_back', rolled_back_at=now() WHERE id=c.id;
  INSERT INTO login_alias_events(user_id,event,detail) VALUES (canon,'consolidation_rolled_back',jsonb_build_object('retired',old));
END $$;
COMMIT;
