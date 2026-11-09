-- @file 05-source/database/40-functions/api/admin-support-reply.sql
-- @purpose Ghi cho hành động `admin-support-reply`: quản trị trả lời trong cuộc (vai trò admin) → học viên thấy chưa đọc; quản trị đã đọc
-- @sql-object api.admin_support_reply
-- @standards SQL-05, SQL-07, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.admin_support_reply(p_thread uuid, p_body text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_platform_admin();
  if not exists (select 1 from app.support_threads where id = p_thread) then raise exception 'not found' using errcode = '42501'; end if;
  insert into app.support_messages (thread_id, role, body) values (p_thread, 'admin', btrim(p_body));
  update app.support_threads set unread_user = true, unread_admin = false, last_message_at = now() where id = p_thread;
  insert into app.admin_audit (actor, action, target) values (app.current_user_id(), 'support.reply', p_thread::text);
end $$;
