-- @file 05-source/database/40-functions/api/import-roster.sql
-- @purpose Ghi cho hành động `import-roster`: upsert danh sách lớp [{code, fullName, displayName?, birthYear?, team?}] (≤ 80 dòng); trả số dòng ghi
-- @sql-object api.import_roster
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/db-data-layer
create or replace function api.import_roster(p_class uuid, p_rows jsonb) returns integer
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_school uuid := app.current_school(); v_n integer;
begin
  perform app.assert_teacher(p_class);
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 80 then
    raise exception 'roster must be an array of at most 80 rows' using errcode = '22023';
  end if;
  insert into app.teams (school_id, class_id, name)
  select distinct v_school, p_class, btrim(r.team) from jsonb_to_recordset(p_rows) as r(team text)
  where nullif(btrim(r.team), '') is not null on conflict (class_id, name) do nothing;
  insert into app.students (school_id, class_id, external_code, full_name, display_name, birth_year, team_id)
  select v_school, p_class, r.code, btrim(r."fullName"),
         coalesce(nullif(btrim(r."displayName"), ''), regexp_replace(btrim(r."fullName"), '^.*\s', '')),
         r."birthYear", t.id
  from jsonb_to_recordset(p_rows) as r(code text, "fullName" text, "displayName" text, "birthYear" smallint, team text)
  left join app.teams t on t.class_id = p_class and t.name = btrim(r.team)
  on conflict (class_id, external_code) do update
    set full_name = excluded.full_name, display_name = excluded.display_name,
        birth_year = excluded.birth_year, team_id = excluded.team_id;
  get diagnostics v_n = row_count;
  return v_n;
end $$;
