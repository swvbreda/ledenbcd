-- Data-only migration; no Auth table writes, no mail, no fictitious admin actor.
DO $$ BEGIN
 PERFORM public.board_consolidation_prepare('board-bernard-2026-11-30');
 PERFORM public.board_consolidation_prepare('board-dorine-2026-11-30');
 PERFORM public.board_consolidation_prepare('board-stef-2026-11-30');
END $$;
