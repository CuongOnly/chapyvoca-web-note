-- @file 05-source/database/40-functions/api/admin-create-school.sql
-- @purpose Ghi cho hành động `admin-create-school`: platform_admin tạo trường + ghi nhật ký
-- @sql-object api.admin_create_school
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-admin-console
create or replace function api.admin_create_school(p_name text) returns uuid
language plpgsql security definer set search_path = pg_catalog, app as $$
declare v_id uuid := gen_random_uuid();
begin
  perform app.assert_platform_admin();
  insert into app.schools (id, name) values (v_id, btrim(p_name));
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'school.create', v_id::text);
  return v_id;
end $$;
