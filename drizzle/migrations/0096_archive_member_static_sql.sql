CREATE OR REPLACE FUNCTION public.archive_member_with_renumber(_member_id integer)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare _new_id integer; _data jsonb;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    if auth.uid() is null or not (public.has_role(auth.uid(), 'admin') or public.is_board_member(auth.uid())) then
      raise exception 'Niet toegestaan';
    end if;
  end if;
  if _member_id >= 10000 then return _member_id; end if;
  perform pg_advisory_xact_lock(hashtext('members_data_number'));
  select data into _data from members_data where id = _member_id;
  if _data is null then raise exception 'Lid % bestaat niet', _member_id; end if;
  select coalesce(max(id), 10000) + 1 into _new_id from members_data where id >= 10000;
  insert into members_data (id, member_type, data) values (_new_id, 'old', jsonb_set(_data, '{id}', to_jsonb(_new_id)));
  update public.agenda_registrations set member_id=_new_id where member_id=_member_id;
  update public.beleidsmonitor_dossiers set member_id=_new_id where member_id=_member_id;
  update public.coffeeshop_member_links set member_id=_new_id where member_id=_member_id;
  update public.community_self_links set member_id=_new_id where member_id=_member_id;
  update public.contribution_invoices set member_id=_new_id where member_id=_member_id;
  update public.contribution_payments set member_id=_new_id where member_id=_member_id;
  update public.finance_todos set member_id=_new_id where member_id=_member_id;
  update public.informer_debtor_map set member_id=_new_id where member_id=_member_id;
  update public.informer_field_diffs set member_id=_new_id where member_id=_member_id;
  update public.member_affiliations set member_id=_new_id where member_id=_member_id;
  update public.member_allowed_emails set member_id=_new_id where member_id=_member_id;
  update public.member_contributions set member_id=_new_id where member_id=_member_id;
  update public.member_data_consents set member_id=_new_id where member_id=_member_id;
  update public.member_edit_requests set member_id=_new_id where member_id=_member_id;
  update public.member_edits set member_id=_new_id where member_id=_member_id;
  update public.member_location_register_status set member_id=_new_id where member_id=_member_id;
  update public.member_mailing_preferences set member_id=_new_id where member_id=_member_id;
  update public.member_notes set member_id=_new_id where member_id=_member_id;
  update public.member_profiles set member_id=_new_id where member_id=_member_id;
  update public.member_whatsapp_status set member_id=_new_id where member_id=_member_id;
  update public.register_enrichment_proposals set member_id=_new_id where member_id=_member_id;
  update public.shop_logo_optout set member_id=_new_id where member_id=_member_id;
  update public.whatsapp_conversations set member_id=_new_id where member_id=_member_id;
  update public.whatsapp_messages set member_id=_new_id where member_id=_member_id;
  update public.whatsapp_participants set member_id=_new_id where member_id=_member_id;
  update public.whatsapp_preferences set member_id=_new_id where member_id=_member_id;
  update public.board_members set lid_id=_new_id where lid_id=_member_id;
  update public.coffeeshop_register set lid_opgave_member_id=_new_id where lid_opgave_member_id=_member_id;
  update public.board_members set lid_ids = array_replace(lid_ids, _member_id, _new_id) where lid_ids @> array[_member_id];
  delete from members_data where id = _member_id;
  return _new_id;
end;
$function$;
REVOKE EXECUTE ON FUNCTION public.archive_member_with_renumber(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.archive_member_with_renumber(integer) TO authenticated, service_role;