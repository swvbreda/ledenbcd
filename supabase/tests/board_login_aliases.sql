-- Synthetic local identities only; never run against production.
UPDATE login_alias_settings SET enabled=true;
ALTER TABLE board_members ADD COLUMN naam text, ADD COLUMN type text, ADD COLUMN lid_ids int[];
CREATE TABLE members_data(id int PRIMARY KEY,data jsonb NOT NULL);
CREATE TABLE member_edits(member_id int PRIMARY KEY,data jsonb NOT NULL);
INSERT INTO board_members(id,lid_id,lid_ids,naam,type) VALUES
 ('4af96faa-82d6-4f5f-bc57-16989826af81',4,'{4}','Synthetic Huub','bestuurslid'),
 ('01807589-cb88-4237-bf0c-c5f670d2e6eb',37,'{37}','Synthetic Tim','bestuurslid'),
 ('5961145a-79f6-48fd-beb2-35ce7e0774b7',8,'{8}','Synthetic Bernard','bestuurslid'),
 ('43b489fc-136c-4288-a2c1-f265e2865215',21,'{21}','Synthetic Dorine','bestuurslid'),
 ('5aaa5c21-3add-42ff-a4c2-dd3d9bf8cabd',14,'{14}','Synthetic Stef','bestuurslid'),
 ('0b8d0e17-560e-4b81-bee0-706f3a8bfe4f',NULL,'{}','Synthetic Simone','bestuurslid');
INSERT INTO auth.users VALUES
 ('dda53511-976a-48cd-91a5-628c7f0afe21','huub@coffeeshopbond.nl',now(),null,null),
 ('05e58e9d-71ad-4ba2-a34f-d5783ccacf33','timdewilde87@gmail.com',now(),null,null),
 ('15adafb2-cb6a-4212-8604-68d27814ba59','bernard@coffeeshopbond.nl',now(),null,null),
 ('0646db6f-86f0-4fef-89ab-10f069782bc7','dorine@coffeeshopbond.nl',now(),null,null),
 ('c10ee30e-c82e-47e5-8c81-ab97eb2fd69a','stef@coffeeshopbond.nl',now(),null,null),
 ('00000000-0000-0000-0000-000000001001','info@coffeeshop-relax.nl',now(),null,null),
 ('00000000-0000-0000-0000-000000001002','dorine@vanhamholding.com',now(),null,null),
 ('00000000-0000-0000-0000-000000001003','stef@thepink.nl',now(),null,null);
INSERT INTO member_profiles VALUES(37,'05e58e9d-71ad-4ba2-a34f-d5783ccacf33');
INSERT INTO user_roles(user_id,role) VALUES('05e58e9d-71ad-4ba2-a34f-d5783ccacf33','user');
INSERT INTO members_data VALUES
 (4,'{"contacten":[{"naam":"Huub van den Brink","email":"huub@splif.nl"}]}'),
 (37,'{"contacten":[{"naam":"Tim de Wilde","email":"wrong@example.test"}]}'),
 (8,'{"contacten":[{"naam":"Bernard van Nierop","email":"info@coffeeshop-relax.nl"}]}'),
 (21,'{"contacten":[{"naam":"Dorine Buchener","email":"dorine@vanhamholding.com"}]}'),
 (14,'{"contacten":[{"naam":"Stef Couwenberg","email":"stef@thepink.nl"}]}');
INSERT INTO member_edits VALUES(37,'{"contacten":[{"naam":"Tim de Wilde","email":"timdewilde87@gmail.com"}]}');
\ir ../rollout/login_aliases/20_board_direct.sql
CREATE FUNCTION public.assert_board(ok boolean,label text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %',label; END IF; RAISE NOTICE 'PASS: %',label; END $$;
SELECT assert_board((SELECT count(*)=2 FROM login_alias_board_status() WHERE status='ready'),'Huub and Tim alone ready, edits merged');
SELECT assert_board((SELECT count(*)=3 FROM login_alias_board_status() WHERE status='blocked'),'Bernard Dorine Stef duplicate accounts blocked');
SELECT assert_board((SELECT status='skipped' FROM login_alias_board_status() WHERE person_email='simone@coffeeshopbond.nl'),'Simone skipped');
CREATE TEMP TABLE before_auth AS SELECT * FROM auth.users;
CREATE TEMP TABLE before_roles AS SELECT * FROM user_roles;
CREATE TEMP TABLE before_profiles AS SELECT * FROM member_profiles;
DO $$ BEGIN
 BEGIN PERFORM login_alias_board_link('05e58e9d-71ad-4ba2-a34f-d5783ccacf33','4af96faa-82d6-4f5f-bc57-16989826af81'); RAISE EXCEPTION 'unexpected authorization'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'not_allowed' THEN RAISE; END IF; END;
 BEGIN PERFORM login_alias_board_link('00000000-0000-0000-0000-0000000000a1','5961145a-79f6-48fd-beb2-35ce7e0774b7'); RAISE EXCEPTION 'unexpected consolidation'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'conflict' THEN RAISE; END IF; END;
 BEGIN PERFORM login_alias_board_link('00000000-0000-0000-0000-0000000000a1','e18f0f66-96b1-42b5-8a01-1f0dd4a693b6'); RAISE EXCEPTION 'Joachim changed'; EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'conflict' THEN RAISE; END IF; END;
END $$;
UPDATE board_members SET type='aspirant' WHERE lid_id=4;
SELECT assert_board(NOT EXISTS(SELECT 1 FROM login_alias_board_status() WHERE person_email='huub@coffeeshopbond.nl'),'aspirant excluded');
UPDATE board_members SET type='bestuurslid' WHERE lid_id=4;
UPDATE board_members SET lid_id=NULL,lid_ids='{}' WHERE id='4af96faa-82d6-4f5f-bc57-16989826af81';
SELECT assert_board((SELECT status='blocked' FROM login_alias_board_status() WHERE person_email='huub@coffeeshopbond.nl'),'empty board membership blocks, including NULL');
UPDATE board_members SET lid_id=4,lid_ids='{4}' WHERE id='4af96faa-82d6-4f5f-bc57-16989826af81';
INSERT INTO members_data VALUES(99,'{"contacten":[{"naam":"Another person","email":"huub@splif.nl"}]}');
SELECT assert_board((SELECT status='blocked' FROM login_alias_board_status() WHERE person_email='huub@coffeeshopbond.nl'),'ambiguous contact blocked');
DELETE FROM members_data WHERE id=99;
UPDATE auth.users SET email_confirmed_at=NULL WHERE email='huub@coffeeshopbond.nl';
SELECT assert_board((SELECT status='blocked' FROM login_alias_board_status() WHERE person_email='huub@coffeeshopbond.nl'),'unconfirmed primary blocked');
UPDATE auth.users SET email_confirmed_at=(SELECT email_confirmed_at FROM before_auth WHERE email='huub@coffeeshopbond.nl') WHERE email='huub@coffeeshopbond.nl';
INSERT INTO login_email_aliases(user_id,email,kind,status) VALUES('00000000-0000-0000-0000-0000000000c1','huub@splif.nl','personal','pending_verification');
SELECT assert_board((SELECT status='blocked' FROM login_alias_board_status() WHERE person_email='huub@coffeeshopbond.nl'),'alias owned by another account blocked');
DELETE FROM login_email_aliases WHERE email='huub@splif.nl';
SELECT assert_board(login_alias_board_link('00000000-0000-0000-0000-0000000000a1','4af96faa-82d6-4f5f-bc57-16989826af81')='linked','Huub direct link');
SELECT assert_board(login_alias_board_link('00000000-0000-0000-0000-0000000000a1','4af96faa-82d6-4f5f-bc57-16989826af81')='already_active','idempotent');
SELECT assert_board(login_alias_board_link('00000000-0000-0000-0000-0000000000a1','01807589-cb88-4237-bf0c-c5f670d2e6eb')='linked','Tim direct link');
SELECT assert_board((SELECT user_id='05e58e9d-71ad-4ba2-a34f-d5783ccacf33' FROM login_email_aliases WHERE email='tim@coffeeshopbond.nl'),'Tim retained UUID');
SELECT assert_board((SELECT user_id='dda53511-976a-48cd-91a5-628c7f0afe21' AND verification_method='admin_assignment' AND code_hash IS NULL AND verified_at IS NULL FROM login_email_aliases WHERE email='huub@splif.nl'),'Huub retained UUID no mailbox proof invented');
SELECT assert_board(NOT EXISTS((SELECT * FROM auth.users EXCEPT SELECT * FROM before_auth) UNION ALL(SELECT * FROM before_auth EXCEPT SELECT * FROM auth.users)),'Auth credentials and sessions untouched');
SELECT assert_board(NOT EXISTS((SELECT * FROM user_roles EXCEPT SELECT * FROM before_roles) UNION ALL(SELECT * FROM before_roles EXCEPT SELECT * FROM user_roles)),'no roles changed');
SELECT assert_board(NOT EXISTS((SELECT * FROM member_profiles EXCEPT SELECT * FROM before_profiles) UNION ALL(SELECT * FROM before_profiles EXCEPT SELECT * FROM member_profiles)),'member profiles untouched');
SELECT assert_board(NOT has_function_privilege('authenticated','login_alias_board_link(uuid,uuid)','execute'),'no direct client actor spoofing');
SELECT assert_board(NOT has_function_privilege('anon','login_alias_board_status()','execute'),'no anonymous account information');
SELECT assert_board(login_alias_revoke('00000000-0000-0000-0000-0000000000a1',(SELECT id FROM login_email_aliases WHERE email='huub@splif.nl')),'revocable via existing workflow');