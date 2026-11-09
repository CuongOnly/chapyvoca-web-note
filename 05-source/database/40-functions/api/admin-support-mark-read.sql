-- @file 05-source/database/40-functions/api/admin-support-mark-read.sql
-- @purpose Quản trị mở một cuộc → bỏ cờ "chưa đọc" phía quản trị
-- @sql-object api.admin_support_mark_read
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.admin_support_mark_read(p_thread uuid) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  update app.support_threads set unread_admin = false where id = p_thread;
end $$;
