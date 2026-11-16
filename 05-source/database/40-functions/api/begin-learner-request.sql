-- @file 05-source/database/40-functions/api/begin-learner-request.sql
-- @purpose Đặt ngữ cảnh giao dịch cho học viên (không có trường): app.user_id = học viên, không trường, không quyền quản trị — gọi ĐẦU TIÊN trong mọi yêu cầu của học viên
-- @sql-object api.begin_learner_request
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-google-sign-in
create or replace function api.begin_learner_request(p_user text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  if p_user is null or length(p_user) not between 1 and 64 then raise exception 'no request context' using errcode = '42501'; end if;
  perform set_config('app.user_id', p_user, true);
  perform set_config('app.school_id', '', true);
  perform set_config('app.admin', 'off', true);
  perform set_config('app.service', '', true); -- không mang cờ dịch vụ thanh toán sang yêu cầu người dùng (ADR-0019)
end $$;
