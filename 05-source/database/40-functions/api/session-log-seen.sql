-- @file 05-source/database/40-functions/api/session-log-seen.sql
-- @purpose Học viên còn hoạt động (trình duyệt báo mỗi ~2 phút khi tab mở): cập nhật lần hoạt động cuối của phiên CỦA CHÍNH MÌNH (tối đa một lần mỗi 60 s)
-- @sql-object api.session_log_seen
-- @standards SQL-05, SEC-04, ALG (gom ghi)
-- @change openspec/changes/add-admin-activity
create or replace function api.session_log_seen(p_session text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_learner();
  update app.session_log set last_seen_at = now()
  where session_id = p_session and user_id = app.current_user_id() and ended_at is null and last_seen_at < now() - interval '60 seconds';
end $$;
