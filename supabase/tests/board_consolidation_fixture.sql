-- Isolated synthetic fixture; approved routing IDs are the only production identifiers.
ALTER FUNCTION public.has_role(uuid,public.app_role) RENAME TO fixture_has_role;
CREATE FUNCTION public.has_role(_user_id uuid,_role public.app_role) RETURNS boolean LANGUAGE sql AS $$ SELECT public.fixture_has_role(_user_id,_role) $$;
ALTER FUNCTION public.is_board_member(uuid) RENAME TO fixture_is_board_member;
CREATE FUNCTION public.is_board_member(_user_id uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT public.fixture_is_board_member(_user_id) $$;
ALTER TABLE auth.users ADD COLUMN encrypted_password text NOT NULL DEFAULT 'synthetic-hash';
CREATE TABLE auth.mfa_factors(id uuid PRIMARY KEY,user_id uuid,factor_type text,status text);
CREATE TABLE auth.sessions(id uuid PRIMARY KEY,user_id uuid);
CREATE TABLE auth.refresh_tokens(id serial,user_id text,revoked boolean);
ALTER TABLE member_profiles ADD COLUMN id uuid DEFAULT gen_random_uuid();
ALTER TABLE member_profiles ADD COLUMN created_at timestamptz DEFAULT now();
ALTER TABLE member_profiles ADD UNIQUE(user_id);
ALTER TABLE board_members ADD COLUMN type text DEFAULT 'bestuurslid',ADD COLUMN lid_ids int[],ADD COLUMN bond_email text;
CREATE TABLE members_data(id int PRIMARY KEY,data jsonb);
CREATE TABLE member_edits(member_id int PRIMARY KEY,data jsonb);
CREATE TABLE account_access_revocations(user_id uuid PRIMARY KEY);
CREATE TABLE survey_completions(id uuid PRIMARY KEY,survey_id uuid,user_id uuid,location_name text);
ALTER TABLE survey_completions ENABLE ROW LEVEL SECURITY;
CREATE TABLE functional_test_link(id uuid,user_id uuid);
CREATE TABLE embedded_test_link(id uuid,data jsonb);
CREATE FUNCTION contact_revoked_link_guard() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NEW; END $$;
CREATE TRIGGER revoked_profile BEFORE INSERT OR UPDATE ON member_profiles FOR EACH ROW EXECUTE FUNCTION contact_revoked_link_guard();
INSERT INTO auth.users(id,email,email_confirmed_at) VALUES
 ('15adafb2-cb6a-4212-8604-68d27814ba59','bernard@coffeeshopbond.nl',now()),
 ('c12897fa-2b62-4796-addf-45870e8a33d5','info@coffeeshop-relax.nl',now()),
 ('0646db6f-86f0-4fef-89ab-10f069782bc7','dorine@coffeeshopbond.nl',now()),
 ('fb4bed57-445c-45d0-86a1-c4f1b0394b43','dorine@vanhamholding.com',now()),
 ('c10ee30e-c82e-47e5-8c81-ab97eb2fd69a','stef@coffeeshopbond.nl',now()),
 ('5d06a536-dae8-4dc3-bbf4-1a2e0e3e629b','stef@thepink.nl',now());
INSERT INTO user_roles(user_id,role) VALUES
 ('15adafb2-cb6a-4212-8604-68d27814ba59','admin'),('c12897fa-2b62-4796-addf-45870e8a33d5','user'),
 ('0646db6f-86f0-4fef-89ab-10f069782bc7','admin'),('fb4bed57-445c-45d0-86a1-c4f1b0394b43','user'),
 ('c10ee30e-c82e-47e5-8c81-ab97eb2fd69a','admin'),('5d06a536-dae8-4dc3-bbf4-1a2e0e3e629b','user');
INSERT INTO member_profiles(member_id,user_id) VALUES
 (8,'c12897fa-2b62-4796-addf-45870e8a33d5'),(21,'fb4bed57-445c-45d0-86a1-c4f1b0394b43'),(14,'5d06a536-dae8-4dc3-bbf4-1a2e0e3e629b');
INSERT INTO board_members(id,lid_id,lid_ids,bond_email) VALUES
 ('5961145a-79f6-48fd-beb2-35ce7e0774b7',8,'{8}','bernard@coffeeshopbond.nl'),
 ('43b489fc-136c-4288-a2c1-f265e2865215',21,'{21}','dorine@coffeeshopbond.nl'),
 ('5aaa5c21-3add-42ff-a4c2-dd3d9bf8cabd',14,'{14}','stef@coffeeshopbond.nl');
INSERT INTO members_data VALUES
 (8,'{"contacten":[{"naam":"Bernard van Nierop","email":"info@coffeeshop-relax.nl"}]}'),
 (21,'{"contacten":[{"naam":"Dorine Buchener","email":"dorine@vanhamholding.com"}]}'),
 (14,'{"contacten":[{"naam":"Stef Couwenberg","email":"stef@thepink.nl"}]}');
INSERT INTO survey_completions VALUES
 ('00000000-0000-0000-0000-000000009001','00000000-0000-0000-0000-000000009002','c12897fa-2b62-4796-addf-45870e8a33d5','Synthetic location'),
 ('00000000-0000-0000-0000-000000009003','00000000-0000-0000-0000-000000009002','5d06a536-dae8-4dc3-bbf4-1a2e0e3e629b','Synthetic location');
UPDATE login_alias_settings SET enabled=true;
