-- @file 05-source/database/40-functions/api/begin-service-request.sql
-- @purpose Ngữ cảnh giao dịch cho dịch vụ máy-với-máy (chỉ 'billing': webhook SePay + đối soát) — không người dùng, không quyền quản trị, bật app.service; server chỉ gọi SAU khi đã kiểm khoá webhook (ADR-0019 §3)
-- @sql-object api.begin_service_request
-- @standards SQL-05, SEC-04, rule 12
-- @change openspec/changes/add-paywall
create or replace function api.begin_service_request(p_service text) returns void
language plpgsql security definer set search_path = pg_catalog, app as $$
begin
  if p_service is distinct from 'billing' then raise exception 'unknown service' using errcode = '42501'; end if;
  perform set_config('app.user_id', '', true);
  perform set_config('app.school_id', '', true);
  perform set_config('app.admin', 'off', true);
  perform set_config('app.service', p_service, true);
end $$;
