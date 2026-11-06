-- @file 05-source/database/40-functions/api/set-site-setting.sql
-- @purpose Ghi cho hành động `set-site-setting`: platform_admin đặt một cài đặt (giá trị đã kiểm ở server) + ghi nhật ký
-- @sql-object api.set_site_setting
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-admin-console
create or replace function api.set_site_setting(p_key text, p_value jsonb) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  insert into app.site_settings (key, value, updated_by) values (p_key, p_value, app.current_user_id())
  on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now();
  insert into app.admin_audit (actor, action, target, detail)
  values (app.current_user_id(), 'setting.set', p_key, jsonb_build_object('value', p_value));
end $$;
