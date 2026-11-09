-- @file 05-source/database/40-functions/api/support-release-answer.sql
-- @purpose Trả lại lượt đã giữ khi AI không trả lời được (lỗi mạng / bị chặn) — học viên không mất lượt oan
-- @sql-object api.support_release_answer
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-chapy-assistant
create or replace function api.support_release_answer() returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform app.assert_learner();
  update app.assistant_usage set used = greatest(used - 1, 0) where user_id = app.current_user_id() and day = (now() at time zone 'Asia/Ho_Chi_Minh')::date;
end $$;
