-- @file 05-source/database/40-functions/api/support-mark-read.sql
-- @purpose Học viên đã xem cuộc của mình → bỏ cờ "chưa đọc" phía học viên (gọi khi mở cuộc)
-- @sql-object api.support_mark_read
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.support_mark_read(p_thread uuid) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_learner();
  update app.support_threads set unread_user = false where id = p_thread and user_id = app.current_user_id();
end $$;
