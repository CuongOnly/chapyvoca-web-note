-- @file 05-source/database/40-functions/api/reset-site-setting.sql
-- @purpose Ghi cho hành động `reset-site-setting`: xoá giá trị → về mặc định trong code + ghi nhật ký
-- @sql-object api.reset_site_setting
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-admin-console
create or replace function api.reset_site_setting(p_key text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  delete from app.site_settings where key = p_key;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'setting.reset', p_key);
end $$;
