-- Board-only direct assignments. No account consolidation, roles or Auth writes.
-- Fixed approved identity pairs; current board/contact rows remain prerequisites.
CREATE OR REPLACE FUNCTION public.login_alias_board_status()
RETURNS TABLE(board_id uuid, person_label text, person_email text, alias_email text, status text, blocker text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
 WITH approved(board_id, uid, member_id, primary_email, alias_email, contact_email, contact_name) AS (VALUES
 ('4af96faa-82d6-4f5f-bc57-16989826af81'::uuid,'dda53511-976a-48cd-91a5-628c7f0afe21'::uuid,4,'huub@coffeeshopbond.nl','huub@splif.nl','huub@splif.nl','Huub van den Brink'),
 ('01807589-cb88-4237-bf0c-c5f670d2e6eb'::uuid,'05e58e9d-71ad-4ba2-a34f-d5783ccacf33'::uuid,37,'timdewilde87@gmail.com','tim@coffeeshopbond.nl','timdewilde87@gmail.com','Tim de Wilde'),
 ('5961145a-79f6-48fd-beb2-35ce7e0774b7'::uuid,'15adafb2-cb6a-4212-8604-68d27814ba59'::uuid,8,'bernard@coffeeshopbond.nl','info@coffeeshop-relax.nl','info@coffeeshop-relax.nl','Bernard van Nierop'),
 ('43b489fc-136c-4288-a2c1-f265e2865215'::uuid,'0646db6f-86f0-4fef-89ab-10f069782bc7'::uuid,21,'dorine@coffeeshopbond.nl','dorine@vanhamholding.com','dorine@vanhamholding.com','Dorine Buchener'),
 ('5aaa5c21-3add-42ff-a4c2-dd3d9bf8cabd'::uuid,'c10ee30e-c82e-47e5-8c81-ab97eb2fd69a'::uuid,14,'stef@coffeeshopbond.nl','stef@thepink.nl','stef@thepink.nl','Stef Couwenberg')
 ), contacts AS (
 SELECT m.id AS member_id, c.value AS contact
 FROM members_data m LEFT JOIN member_edits e ON e.member_id=m.id
 CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof((m.data||coalesce(e.data,'{}'::jsonb))->'contacten')='array'
 THEN (m.data||coalesce(e.data,'{}'::jsonb))->'contacten' ELSE '[]'::jsonb END) c
 ), checked AS (
 SELECT p.*, b.naam, a.status AS alias_status,
 CASE
 WHEN NOT coalesce((p.member_id=ANY(coalesce(b.lid_ids,'{}'::int[])) OR b.lid_id=p.member_id),false)
   OR (SELECT count(*) FROM contacts c WHERE lower(btrim(c.contact->>'email'))=p.contact_email)<>1
   OR NOT EXISTS(SELECT 1 FROM contacts c WHERE c.member_id=p.member_id AND lower(btrim(c.contact->>'email'))=p.contact_email AND btrim(c.contact->>'naam')=p.contact_name)
 THEN 'De contactrij is niet eenduidig bij dit bestuurslid vastgesteld.'
 WHEN NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p.uid AND lower(u.email)=p.primary_email AND u.email_confirmed_at IS NOT NULL AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until<now()))
 THEN 'Het behouden account is niet eenduidig actief en bevestigd.'
 WHEN EXISTS(SELECT 1 FROM auth.users u WHERE lower(u.email)=p.alias_email AND u.deleted_at IS NULL)
 THEN 'Twee accounts: verliesvrije overdracht van ledenprofiel, toewijzingen en sessies is nog niet beschikbaar. Niet gekoppeld.'
 WHEN EXISTS(SELECT 1 FROM login_email_aliases x WHERE x.email=p.primary_email AND x.status<>'revoked')
   OR (a.id IS NOT NULL AND a.user_id<>p.uid)
 THEN 'Dit adres is al aan een andere identiteit gekoppeld.'
 WHEN p.member_id=37 AND NOT EXISTS(SELECT 1 FROM member_profiles mp WHERE mp.user_id=p.uid AND mp.member_id=37)
 THEN 'Het behouden account is niet meer gekoppeld aan lid 37.'
 ELSE NULL END AS blocker
 FROM approved p JOIN board_members b ON b.id=p.board_id AND b.type='bestuurslid'
 LEFT JOIN login_email_aliases a ON a.email=p.alias_email AND a.status<>'revoked'
 )
 SELECT c.board_id,c.naam,c.primary_email,c.alias_email,
 CASE WHEN c.blocker IS NOT NULL THEN 'blocked' WHEN c.alias_status='active' THEN 'active' ELSE 'ready' END,c.blocker FROM checked c
 UNION ALL
 SELECT b.id,b.naam,'joahelms@gmail.com','joachim@coffeeshopbond.nl','unchanged','Al actief; blijft ongewijzigd.'
 FROM board_members b WHERE b.id='e18f0f66-96b1-42b5-8a01-1f0dd4a693b6' AND b.type='bestuurslid'
 UNION ALL
 SELECT b.id,b.naam,'simone@coffeeshopbond.nl',NULL,'skipped','Geen ondubbelzinnig vastgesteld tweede adres.'
 FROM board_members b WHERE b.id='0b8d0e17-560e-4b81-bee0-706f3a8bfe4f' AND b.type='bestuurslid'
 ORDER BY 2
$$;

CREATE OR REPLACE FUNCTION public.login_alias_board_link(_actor uuid, _board_id uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s record; uid uuid; r login_email_aliases;
BEGIN
 IF NOT login_aliases_on() OR _actor IS NULL OR NOT has_role(_actor,'admin') THEN RAISE EXCEPTION 'not_allowed'; END IF;
 -- Serialize these assignments and lock prerequisite rows against concurrent edits.
 PERFORM pg_advisory_xact_lock(hashtext('login_alias_board_link'));
 LOCK TABLE board_members, members_data, member_edits, member_profiles IN SHARE MODE;
 LOCK TABLE auth.users IN SHARE MODE;
 LOCK TABLE login_email_aliases IN SHARE ROW EXCLUSIVE MODE;
 SELECT * INTO s FROM login_alias_board_status() WHERE board_id=_board_id;
 IF NOT FOUND OR s.status NOT IN ('ready','active') THEN RAISE EXCEPTION 'conflict'; END IF;
 IF s.status='active' THEN RETURN 'already_active'; END IF;
 SELECT id INTO STRICT uid FROM auth.users WHERE lower(email)=s.person_email AND deleted_at IS NULL;
 SELECT * INTO r FROM login_email_aliases WHERE email=s.alias_email AND status<>'revoked' FOR UPDATE;
 IF FOUND THEN
 UPDATE login_email_aliases SET status='active',kind='personal',code_hash=NULL,code_expires_at=NULL,code_attempts=0,
 verified_at=NULL,verification_method='admin_assignment',approved_by=_actor,approved_at=now(),
 decision_note='Aangewezen bestuurslid: directe inlognaamkoppeling',updated_at=now() WHERE id=r.id;
 ELSE
 INSERT INTO login_email_aliases(user_id,email,kind,status,verification_method,approved_by,approved_at,decision_note,created_by)
 VALUES(uid,s.alias_email,'personal','active','admin_assignment',_actor,now(),'Aangewezen bestuurslid: directe inlognaamkoppeling',_actor) RETURNING * INTO r;
 END IF;
 INSERT INTO login_alias_events(alias_id,user_id,event,actor,detail)
 VALUES(r.id,uid,'admin_assigned',_actor,jsonb_build_object('board_id',_board_id,'method','admin_assignment'));
 RETURN 'linked';
END $$;
REVOKE ALL ON FUNCTION public.login_alias_board_status() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.login_alias_board_link(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.login_alias_board_status() TO service_role;
GRANT EXECUTE ON FUNCTION public.login_alias_board_link(uuid,uuid) TO service_role;