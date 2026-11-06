-- @file 05-source/database/40-functions/maint/create-school.sql
-- @purpose Thủ tục bảo trì maint.create_school: đưa một trường lên nền tảng (chỉ classplay_maint)
-- @sql-object maint.create_school
-- @standards SQL-05, SEC-04
-- @change openspec/changes/db-data-layer
create or replace function maint.create_school(p_name text) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid := gen_random_uuid();
begin
  perform set_config('app.school_id', v_id::text, true);
  insert into app.schools (id, name) values (v_id, btrim(p_name));
  return v_id;
end $$;
