-- @file 05-source/database/40-functions/api/begin-request.sql
-- @purpose Đặt app.school_id / app.user_id cho giao dịch hiện tại — gọi ĐẦU TIÊN trong mọi yêu cầu (sau khi Better Auth đã xác thực)
-- @sql-object api.begin_request
-- @standards SQL-05, SEC-04
-- @change openspec/changes/db-data-layer
create or replace function api.begin_request(p_school uuid, p_user text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  if p_school is null or p_user is null or length(p_user) not between 1 and 64 then
    raise exception 'no request context' using errcode = '42501';
  end if;
  perform set_config('app.school_id', p_school::text, true);
  perform set_config('app.user_id', p_user, true);
  perform set_config('app.service', '', true); -- không mang cờ dịch vụ thanh toán sang yêu cầu người dùng (ADR-0019)
end $$;
