DO $guard$
DECLARE definition text; old_guard text := 'NOT (p.member_id=ANY(coalesce(b.lid_ids,''{}''::int[])) OR b.lid_id=p.member_id)'; new_guard text := 'NOT coalesce((p.member_id=ANY(coalesce(b.lid_ids,''{}''::int[])) OR b.lid_id=p.member_id),false)';
BEGIN
 SELECT pg_get_functiondef('public.login_alias_board_status()'::regprocedure) INTO definition;
 IF strpos(definition,old_guard)>0 THEN EXECUTE replace(definition,old_guard,new_guard);
 ELSIF strpos(definition,new_guard)=0 THEN RAISE EXCEPTION 'unexpected board status definition';
 END IF;
END $guard$;