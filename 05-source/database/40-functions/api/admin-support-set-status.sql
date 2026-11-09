-- @file 05-source/database/40-functions/api/admin-support-set-status.sql
-- @purpose Ghi cho hành động `admin-support-status`: quản trị đặt trạng thái cuộc (mở / cần người / đã xử lý) và đánh dấu đã đọc
-- @sql-object api.admin_support_set_status
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.admin_support_set_status(p_thread uuid, p_status text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  update app.support_threads set status = p_status, unread_admin = false where id = p_thread;
  if not found then raise exception 'not found' using errcode = '42501'; end if;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'support.status', p_thread::text || ':' || p_status);
end $$;
