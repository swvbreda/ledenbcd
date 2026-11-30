BEGIN;
-- Pure helpers mirror src/lib/memberLocations.ts. No member/source rows are changed.
CREATE OR REPLACE FUNCTION public.bcd_loc_norm(t text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT regexp_replace(lower(coalesce(t,'')), '[^a-z0-9]', '', 'g') $$;
CREATE OR REPLACE FUNCTION public.bcd_loc_distance(a text,b text) RETURNS integer LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE prev integer[]; curr integer[]; i integer; j integer;
BEGIN
 SELECT array_agg(n) INTO prev FROM generate_series(0,length(b)) n;
 IF length(a)=0 THEN RETURN length(b); END IF;
 FOR i IN 1..length(a) LOOP
 curr:=ARRAY[i];
 IF length(b)>0 THEN FOR j IN 1..length(b) LOOP curr:=array_append(curr,least(curr[j]+1,prev[j+1]+1,prev[j]+CASE WHEN substr(a,i,1)=substr(b,j,1) THEN 0 ELSE 1 END)); END LOOP; END IF;
 prev:=curr;
 END LOOP;
 RETURN prev[length(b)+1];
END $$;
CREATE OR REPLACE FUNCTION public.bcd_loc_name(a text,b text) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
WITH n AS (SELECT regexp_replace(public.bcd_loc_norm(a),'^coffeeshop','') x,regexp_replace(public.bcd_loc_norm(b),'^coffeeshop','') y)
SELECT x<>'' AND y<>'' AND (x=y OR (least(length(x),length(y))>=7 AND public.bcd_loc_distance(x,y)::numeric/greatest(length(x),length(y))<=0.25)) FROM n $$;
CREATE OR REPLACE FUNCTION public.bcd_loc_physical(a jsonb,b jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE ap text:=public.bcd_loc_norm(a->>'postcode'); bp text:=public.bcd_loc_norm(b->>'postcode'); aa text:=public.bcd_loc_norm(a->>'adres'); ba text:=public.bcd_loc_norm(b->>'adres'); ac text:=public.bcd_loc_norm(a->>'plaats'); bc text:=public.bcd_loc_norm(b->>'plaats'); an text; bn text; ah text; bh text; ast text; bst text;
BEGIN
 IF ap<>'' AND ap=bp AND (aa='' OR ba='' OR aa=ba) THEN RETURN true; END IF;
 IF aa<>'' AND aa=ba AND (ac='' OR bc='' OR ac=bc) THEN RETURN true; END IF;
 IF ac='' OR bc='' OR ac<>bc THEN RETURN false; END IF;
 an:=coalesce(substring(lower(a->>'adres') from '\m[0-9]+\s*[a-z]{0,3}\M'),'');bn:=coalesce(substring(lower(b->>'adres') from '\m[0-9]+\s*[a-z]{0,3}\M'),'');
 ah:=coalesce(substring(an from '[0-9]+'),'');bh:=coalesce(substring(bn from '[0-9]+'),'');
 ast:=public.bcd_loc_norm(replace(lower(a->>'adres'),an,''));bst:=public.bcd_loc_norm(replace(lower(b->>'adres'),bn,''));
 IF ah='' OR ah<>bh OR least(length(ast),length(bst))<8 THEN RETURN false; END IF;
 IF public.bcd_loc_distance(ast,bst)::numeric/greatest(length(ast),length(bst))>0.22 THEN RETURN false; END IF;
 IF public.bcd_loc_norm(replace(an,ah,''))<>public.bcd_loc_norm(replace(bn,bh,'')) THEN RETURN ap=bp AND public.bcd_loc_name(a->>'naam',b->>'naam'); END IF;
 RETURN true;
END $$;
CREATE OR REPLACE FUNCTION public.bcd_loc_deleted(l jsonb,d jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
WITH n AS (SELECT upper(public.bcd_loc_norm(l->>'postcode')) p,public.bcd_loc_norm(l->>'adres') a)
SELECT coalesce(d,'[]'::jsonb) ? (CASE WHEN p<>'' AND a<>'' THEN 'locatie:'||p||'|'||a WHEN a<>'' THEN 'locatie:adres:'||a WHEN p<>'' THEN 'postcode:'||p ELSE 'naam:'||public.bcd_loc_norm(l->>'naam')||'|plaats:'||public.bcd_loc_norm(l->>'plaats') END)
 OR coalesce(d,'[]'::jsonb) ? (CASE WHEN p<>'' THEN 'postcode:'||p WHEN a<>'' THEN 'adres:'||a ELSE 'naam:'||public.bcd_loc_norm(l->>'naam')||'|plaats:'||public.bcd_loc_norm(l->>'plaats') END) FROM n $$;
CREATE OR REPLACE FUNCTION public.bcd_canonical_locations(base jsonb,_overlay jsonb,deleted jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE result jsonb:='[]'; dedup jsonb:='[]'; l jsonb; c jsonb; pair record; used integer[]:='{}'; idx integer; hit integer; field record; same_place boolean;
BEGIN
 IF jsonb_typeof(base) IS DISTINCT FROM 'array' THEN base:='[]'; END IF;
 IF jsonb_typeof(_overlay) IS DISTINCT FROM 'array' THEN _overlay:='[]'; END IF;
 FOR l IN SELECT value FROM jsonb_array_elements(base) LOOP
 IF public.bcd_loc_deleted(l,deleted) THEN CONTINUE; END IF;
 hit:=NULL;
 FOR pair IN SELECT value,ordinality::integer idx FROM jsonb_array_elements(_overlay) WITH ORDINALITY LOOP
 c:=pair.value;
 same_place:=public.bcd_loc_norm(l->>'plaats')='' OR public.bcd_loc_norm(c->>'plaats')='' OR public.bcd_loc_norm(l->>'plaats')=public.bcd_loc_norm(c->>'plaats');
 IF NOT(pair.idx=ANY(used)) AND (public.bcd_loc_physical(l,c) OR (public.bcd_loc_norm(l->>'naam')<>'' AND public.bcd_loc_norm(l->>'naam')=public.bcd_loc_norm(c->>'naam') AND same_place)) THEN hit:=pair.idx; EXIT; END IF;
 END LOOP;
 IF hit IS NOT NULL THEN used:=array_append(used,hit);l:=l||(_overlay->(hit-1)); END IF;
 result:=result||jsonb_build_array(l);
 END LOOP;
 FOR pair IN SELECT value,ordinality::integer idx FROM jsonb_array_elements(_overlay) WITH ORDINALITY LOOP
 IF NOT(pair.idx=ANY(used)) AND NOT public.bcd_loc_deleted(pair.value,deleted) THEN result:=result||jsonb_build_array(pair.value); END IF;
 END LOOP;
 FOR l IN SELECT value FROM jsonb_array_elements(result) LOOP
 hit:=NULL;
 FOR pair IN SELECT value,ordinality::integer idx FROM jsonb_array_elements(dedup) WITH ORDINALITY LOOP
 c:=pair.value;
 IF public.bcd_loc_physical(c,l) OR ((public.bcd_loc_norm(c->>'postcode')||public.bcd_loc_norm(c->>'adres')='' OR public.bcd_loc_norm(l->>'postcode')||public.bcd_loc_norm(l->>'adres')='') AND public.bcd_loc_norm(c->>'plaats')=public.bcd_loc_norm(l->>'plaats') AND public.bcd_loc_name(c->>'naam',l->>'naam')) THEN hit:=pair.idx;EXIT;END IF;
 END LOOP;
 IF hit IS NULL THEN dedup:=dedup||jsonb_build_array(l); ELSE
 FOR field IN SELECT key,value FROM jsonb_each(l) LOOP
 IF field.value<>'null'::jsonb AND btrim(field.value#>>'{}')<>'' AND (c->field.key IS NULL OR c->field.key='null'::jsonb OR btrim(c->>field.key)='') THEN c:=jsonb_set(c,ARRAY[field.key],field.value); END IF;
 END LOOP;
 dedup:=jsonb_set(dedup,ARRAY[(hit-1)::text],c);
 END IF;
 END LOOP;
 SELECT coalesce(jsonb_agg(value),'[]'::jsonb) INTO result FROM jsonb_array_elements(dedup) WHERE btrim(coalesce(value->>'adres',''))<>'' OR btrim(coalesce(value->>'plaats',''))<>'';
 RETURN result;
END $$;

-- Membership locations are authoritative; register links describe coverage, never add members/locations.
-- Keep signature, invoker security and existing grants unchanged.
CREATE OR REPLACE FUNCTION public.get_representation_stats()
RETURNS TABLE(gemeente text, landelijke_shops integer, vertegenwoordigde_shops integer, gekoppelde_registershops integer, niet_gekoppelde_locaties integer, koppelingen_zonder_vestiging integer)
LANGUAGE sql STABLE SET search_path=public AS $function$
WITH active_register AS (
 SELECT r.id,coalesce(nullif(btrim(r.gemeente),''),nullif(btrim(r.plaats),'')) gemeente,
 public.bcd_loc_norm(coalesce(r.straat,'')||coalesce(r.huisnummer,'')||coalesce(r.huisnummer_toevoeging,'')||coalesce(r.postcode,'')) addr_key
 FROM coffeeshop_register r WHERE register_telt_mee(r.telt_mee,r.vervallen,r.status,r.raw)
), member_locations AS (
 SELECT md.id member_id, l.ordinality location_index,l.value loc,
 coalesce(nullif(btrim(l.value->>'gemeente'),''),normalize_gemeente(coalesce(nullif(btrim(l.value->>'plaats'),''),nullif(btrim(coalesce(me.data->>'plaats',md.data->>'plaats')),''))),'Onbekend') gemeente
 FROM members_data md LEFT JOIN member_edits me ON me.member_id=md.id
 CROSS JOIN LATERAL jsonb_array_elements(public.bcd_canonical_locations(md.data->'locaties',me.data->'locaties',me.data->'_verwijderdeLocaties')) WITH ORDINALITY l
 WHERE md.member_type IN ('member','lead')
), confirmed AS (
 SELECT DISTINCT ON(l.register_id) l.register_id,l.member_id,nullif(btrim(l.location_key),'') location_key,r.gemeente,r.addr_key
 FROM coffeeshop_member_links l JOIN active_register r ON r.id=l.register_id
 JOIN members_data md ON md.id=l.member_id AND md.member_type IN ('member','lead')
 WHERE l.status='bevestigd' ORDER BY l.register_id,l.bevestigd_op DESC NULLS LAST,l.updated_at DESC
), matched AS (
 SELECT m.*,EXISTS(SELECT 1 FROM confirmed c WHERE c.member_id=m.member_id AND (
 c.location_key=public.bcd_loc_norm(m.loc->>'naam')||'|'||public.bcd_loc_norm(m.loc->>'adres')||'|'||public.bcd_loc_norm(m.loc->>'postcode')
 OR (public.bcd_loc_norm(m.loc->>'adres')<>'' AND c.addr_key=public.bcd_loc_norm(coalesce(m.loc->>'adres','')||coalesce(m.loc->>'postcode','')))
 )) linked FROM member_locations m
), municipalities AS (SELECT gemeente FROM active_register UNION SELECT gemeente FROM member_locations)
SELECT g.gemeente,coalesce(a.n,0)::integer,coalesce(m.n,0)::integer,coalesce(c.n,0)::integer,coalesce(m.unlinked,0)::integer,coalesce(c.no_location,0)::integer
FROM municipalities g
LEFT JOIN (SELECT gemeente,count(*) n FROM active_register GROUP BY gemeente) a USING(gemeente)
LEFT JOIN (SELECT gemeente,count(*) n,count(*) FILTER(WHERE NOT linked) unlinked FROM matched GROUP BY gemeente) m USING(gemeente)
LEFT JOIN (SELECT gemeente,count(*) n,count(*) FILTER(WHERE location_key IS NULL) no_location FROM confirmed GROUP BY gemeente) c USING(gemeente)
ORDER BY g.gemeente;
$function$;

REVOKE ALL ON FUNCTION public.bcd_loc_norm(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bcd_loc_norm(text) TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.bcd_loc_distance(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bcd_loc_distance(text,text) TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.bcd_loc_name(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bcd_loc_name(text,text) TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.bcd_loc_physical(jsonb,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bcd_loc_physical(jsonb,jsonb) TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.bcd_loc_deleted(jsonb,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bcd_loc_deleted(jsonb,jsonb) TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.bcd_canonical_locations(jsonb,jsonb,jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bcd_canonical_locations(jsonb,jsonb,jsonb) TO authenticated,service_role;
COMMIT;