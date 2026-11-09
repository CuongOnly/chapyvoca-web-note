-- @file 05-source/database/40-functions/api/support-request-human.sql
-- @purpose Ghi cho hành động `request-human`: học viên chuyển cuộc của mình sang "cần người hỗ trợ" (quản trị thấy chưa đọc)
-- @sql-object api.support_request_human
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.support_request_human(p_thread uuid) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_learner();
  update app.support_threads set status = 'needs_human', unread_admin = true, last_message_at = now() where id = p_thread and user_id = app.current_user_id();
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;
end $$;
