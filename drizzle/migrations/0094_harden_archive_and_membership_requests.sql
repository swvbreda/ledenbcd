CREATE OR REPLACE FUNCTION public.archive_member_with_renumber(_member_id integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  _new_id integer;
  _data jsonb;
  _i integer;
  _t text;
  _c text;
  _pairs constant text[][] := array[
    ['agenda_registrations','member_id'],
    ['beleidsmonitor_dossiers','member_id'],
    ['coffeeshop_member_links','member_id'],
    ['community_self_links','member_id'],
    ['contribution_invoices','member_id'],
    ['contribution_payments','member_id'],
    ['finance_todos','member_id'],
    ['informer_debtor_map','member_id'],
    ['informer_field_diffs','member_id'],
    ['member_affiliations','member_id'],
    ['member_allowed_emails','member_id'],
    ['member_contributions','member_id'],
    ['member_data_consents','member_id'],
    ['member_edit_requests','member_id'],
    ['member_edits','member_id'],
    ['member_location_register_status','member_id'],
    ['member_mailing_preferences','member_id'],
    ['member_notes','member_id'],
    ['member_profiles','member_id'],
    ['member_whatsapp_status','member_id'],
    ['register_enrichment_proposals','member_id'],
    ['shop_logo_optout','member_id'],
    ['whatsapp_conversations','member_id'],
    ['whatsapp_messages','member_id'],
    ['whatsapp_participants','member_id'],
    ['whatsapp_preferences','member_id'],
    ['board_members','lid_id'],
    ['coffeeshop_register','lid_opgave_member_id']
  ];
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if auth.uid() is null
       or not (public.has_role(auth.uid(), 'admin') or public.is_board_member(auth.uid())) then
      raise exception 'Niet toegestaan';
    end if;
  end if;

  if _member_id >= 10000 then
    return _member_id;
  end if;

  perform pg_advisory_xact_lock(hashtext('members_data_number'));

  select data into _data from members_data where id = _member_id;
  if _data is null then
    raise exception 'Lid % bestaat niet', _member_id;
  end if;

  select coalesce(max(id), 10000) + 1 into _new_id from members_data where id >= 10000;

  insert into members_data (id, member_type, data)
  values (_new_id, 'old', jsonb_set(_data, '{id}', to_jsonb(_new_id)));

  -- Fixed, hardcoded table/column list only; never read from stored rows.
  for _i in 1 .. array_length(_pairs, 1) loop
    _t := _pairs[_i][1];
    _c := _pairs[_i][2];
    execute format('update public.%I set %I = $1 where %I = $2', _t, _c, _c)
      using _new_id, _member_id;
  end loop;

  update public.board_members
  set lid_ids = array_replace(lid_ids, _member_id, _new_id)
  where lid_ids @> array[_member_id];

  delete from members_data where id = _member_id;

  return _new_id;
end;
$function$;

REVOKE EXECUTE ON FUNCTION public.archive_member_with_renumber(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.archive_member_with_renumber(integer) TO authenticated, service_role;

DROP POLICY IF EXISTS "Anyone can submit a request" ON public.membership_requests;
CREATE POLICY "Anyone can submit a valid new request"
ON public.membership_requests FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'new'
  AND matched_member_id IS NULL
  AND match_status IS NULL
  AND (requester_user_id IS NULL OR requester_user_id = auth.uid())
  AND request_type IN ('member','lead','extern','supplier')
  AND length(btrim(full_name)) BETWEEN 1 AND 200
  AND length(btrim(email)) BETWEEN 3 AND 320
  AND email LIKE '%@%'
  AND length(btrim(coffeeshop_name)) BETWEEN 1 AND 200
  AND length(btrim(city)) BETWEEN 1 AND 120
  AND (phone IS NULL OR length(phone) <= 50)
  AND (message IS NULL OR length(message) <= 5000)
);