-- @file 05-source/database/40-functions/api/begin-admin-request.sql
-- @purpose Ngữ cảnh yêu cầu quản trị: app.user_id + cờ app.admin (CSDL vẫn tự kiểm vai trò trong auth.user)
-- @sql-object api.begin_admin_request
-- @standards SQL-05, SEC-04, rule 12
-- @change openspec/changes/add-admin-console
create or replace function api.begin_admin_request(p_user text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  if p_user is null or length(p_user) not between 1 and 64 then raise exception 'no request context' using errcode = '42501'; end if;
  perform set_config('app.user_id', p_user, true);
  perform set_config('app.school_id', '', true);
  perform set_config('app.admin', 'on', true);
  perform set_config('app.service', '', true); -- không mang cờ dịch vụ thanh toán sang yêu cầu người dùng (ADR-0019)
end $$;
