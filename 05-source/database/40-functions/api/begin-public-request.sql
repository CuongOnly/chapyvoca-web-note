-- @file 05-source/database/40-functions/api/begin-public-request.sql
-- @purpose Ngữ cảnh yêu cầu công khai: xoá mọi ngữ cảnh (không trường, không người dùng) — chỉ đọc được dữ liệu công khai
-- @sql-object api.begin_public_request
-- @standards SQL-05, rule 12
-- @change openspec/changes/add-admin-console
create or replace function api.begin_public_request() returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  perform set_config('app.user_id', '', true);
  perform set_config('app.school_id', '', true);
  perform set_config('app.admin', 'off', true);
  perform set_config('app.service', '', true); -- không mang cờ dịch vụ thanh toán sang yêu cầu người dùng (ADR-0019)
end $$;
