-- Synthetic isolated fixture (no production data). Mimics only the shapes the rollout uses.
CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
CREATE SCHEMA auth; CREATE SCHEMA extensions;
CREATE EXTENSION pgcrypto SCHEMA extensions;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('request.uid',true),'')::uuid $$;
CREATE TABLE auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,deleted_at timestamptz,banned_until timestamptz);
CREATE TYPE public.app_role AS ENUM('admin','user','extern','inhuur');
CREATE TABLE public.user_roles(id uuid primary key default gen_random_uuid(),user_id uuid,role app_role,unique(user_id,role));
CREATE FUNCTION public.has_role(u uuid,r app_role) RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=u AND role=r) $$;
CREATE TABLE public.member_profiles(member_id int,user_id uuid);
CREATE TABLE public.board_members(id uuid primary key,lid_id int);
CREATE FUNCTION public.is_board_member(u uuid) RETURNS boolean LANGUAGE sql AS $$
  SELECT EXISTS(SELECT 1 FROM public.board_members b JOIN public.member_profiles m ON m.member_id=b.lid_id WHERE m.user_id=u) $$;
CREATE TABLE public.board_minutes_action_assignees(action_id uuid,user_id uuid,primary key(action_id,user_id));
CREATE TABLE public.board_minutes_action_board_members(action_id uuid,board_member_id uuid,user_id uuid,name text,primary key(action_id,board_member_id));
CREATE TABLE public.internal_project_participants(project_id uuid,user_id uuid,added_by uuid,added_at timestamptz default now(),primary key(project_id,user_id));
CREATE TABLE public.member_notes(id serial,created_by uuid);
GRANT USAGE ON SCHEMA public, auth, extensions TO authenticated, service_role, anon;

-- synthetic people
INSERT INTO auth.users VALUES
 ('00000000-0000-0000-0000-0000000000b1','bestuur@example.test',now(),null,null),
 ('00000000-0000-0000-0000-0000000000a1','admin@example.test',now(),null,null),
 ('00000000-0000-0000-0000-0000000000a2','admin2@example.test',now(),null,null),
 ('00000000-0000-0000-0000-0000000000c1','lid@example.test',now(),null,null),
 ('00000000-0000-0000-0000-0000000000d1','dubbel@example.test',now(),null,null),
 -- consolidation pair: real immutable UUIDs/addresses only, nothing else copied
 ('ae9efe09-17ea-48cf-946d-de801d591459','joahelms@gmail.com',now(),null,null),
 ('86ba346a-1bce-4880-bd1a-d9a971ecc8cb','joachim@coffeeshopbond.nl',now(),null,null);
INSERT INTO public.user_roles(user_id,role) VALUES
 ('00000000-0000-0000-0000-0000000000b1','user'),('00000000-0000-0000-0000-0000000000a1','admin'),
 ('00000000-0000-0000-0000-0000000000a2','admin'),('00000000-0000-0000-0000-0000000000c1','user'),
 ('ae9efe09-17ea-48cf-946d-de801d591459','user'),('86ba346a-1bce-4880-bd1a-d9a971ecc8cb','admin');
INSERT INTO public.board_members VALUES ('00000000-0000-0000-0000-00000000bb01',1),('e18f0f66-96b1-42b5-8a01-1f0dd4a693b6',5);
INSERT INTO public.member_profiles VALUES (1,'00000000-0000-0000-0000-0000000000b1'),(5,'ae9efe09-17ea-48cf-946d-de801d591459');
INSERT INTO public.board_minutes_action_assignees VALUES ('00000000-0000-0000-0000-00000000ac01','86ba346a-1bce-4880-bd1a-d9a971ecc8cb');
INSERT INTO public.board_minutes_action_board_members VALUES ('00000000-0000-0000-0000-00000000ac01','e18f0f66-96b1-42b5-8a01-1f0dd4a693b6','86ba346a-1bce-4880-bd1a-d9a971ecc8cb','J');
INSERT INTO public.internal_project_participants(project_id,user_id) VALUES ('00000000-0000-0000-0000-00000000aa01','86ba346a-1bce-4880-bd1a-d9a971ecc8cb');
INSERT INTO public.member_notes(created_by) VALUES ('86ba346a-1bce-4880-bd1a-d9a971ecc8cb');
