-- @file 05-source/database/40-functions/api/admin-support-delete.sql
-- @purpose Ghi cho hành động `admin-support-delete`: quản trị xoá một cuộc (tin nhắn xoá theo) + nhật ký
-- @sql-object api.admin_support_delete
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.admin_support_delete(p_thread uuid) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  delete from app.support_threads where id = p_thread;
  if not found then raise exception 'not found' using errcode = '42501'; end if;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'support.delete', p_thread::text);
end $$;
