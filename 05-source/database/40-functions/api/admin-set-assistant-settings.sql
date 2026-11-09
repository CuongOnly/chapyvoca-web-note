-- @file 05-source/database/40-functions/api/admin-set-assistant-settings.sql
-- @purpose Ghi cho hành động `admin-set-assistant-settings`: quản trị bật/tắt trợ lý, đổi model, hướng dẫn thêm, hạn mức ngày + nhật ký
-- @sql-object api.admin_set_assistant_settings
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.admin_set_assistant_settings(p_enabled boolean, p_model text, p_extra text, p_quota integer) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  update app.assistant_settings set enabled = p_enabled, model = p_model, extra = btrim(p_extra), daily_quota = p_quota, updated_by = app.current_user_id(), updated_at = now() where id = 1;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'assistant.settings', p_model);
end $$;
