-- Apply only after all three supported Auth Admin archive steps read back successfully.
DO $$ BEGIN
 PERFORM public.board_consolidation_finish('board-bernard-2026-11-30');
 PERFORM public.board_consolidation_finish('board-dorine-2026-11-30');
 PERFORM public.board_consolidation_finish('board-stef-2026-11-30');
END $$;
