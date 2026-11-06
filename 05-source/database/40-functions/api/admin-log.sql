-- @file 05-source/database/40-functions/api/admin-log.sql
-- @purpose Ghi cho hành động quản trị ngoài CSDL app (vd. tạo giáo viên ở schema auth): chỉ thêm một dòng nhật ký
-- @sql-object api.admin_log
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-admin-console
create or replace function api.admin_log(p_action text, p_target text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), p_action, p_target);
end $$;
