-- @file 05-source/database/60-grants/grants.sql
-- @purpose Quyền: app chỉ EXECUTE api.* + SELECT report.*; maint chỉ maint.*; auth chỉ bảng schema auth; trợ giúp ngữ cảnh cho app (RLS kiểm tra bằng vai trò gọi)
-- @sql-object grants
-- @standards SEC-03, SEC-04, SQL-05
-- @change openspec/changes/db-data-layer
revoke execute on all functions in schema api, app, maint from public;
revoke execute on all procedures in schema maint from public;
revoke all on all tables in schema app from public;
grant usage on schema api, report to classplay_app;
grant execute on all functions in schema api to classplay_app;
grant select on all tables in schema report to classplay_app;
grant usage on schema app to classplay_app;
grant execute on function app.current_school(), app.current_user_id(), app.is_platform_admin(), app.assistant_used_today(), app.is_billing_service() to classplay_app;
-- Thanh toán (ADR-0019): CHỈ classplay_billing được bật ngữ cảnh dịch vụ và ghi giao dịch ngân hàng; app bị thu quyền (lỗi ở chỗ khác không giả được tiền).
revoke execute on function api.begin_service_request(text), api.record_bank_transaction(text, jsonb) from classplay_app;
grant usage on schema api to classplay_billing;
grant execute on function api.begin_service_request(text), api.record_bank_transaction(text, jsonb) to classplay_billing;
grant usage on schema maint to classplay_maint;
grant execute on procedure maint.purge_class(uuid, uuid) to classplay_maint;
grant execute on function maint.create_school(text) to classplay_maint;
grant execute on function maint.publish_code_messages(jsonb) to classplay_maint;
alter default privileges in schema api revoke execute on functions from public;
alter default privileges in schema app revoke execute on functions from public;
alter default privileges in schema maint revoke execute on functions from public;
-- Better Auth (server-auth): classplay_auth chỉ đọc/ghi bảng của schema auth; app/maint không có quyền gì ở đó.
grant usage on schema auth to classplay_auth;
grant select, insert, update, delete on all tables in schema auth to classplay_auth;
revoke all on all tables in schema auth from public;
