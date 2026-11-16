-- @file 05-source/database/40-functions/app/is-billing-service.sql
-- @purpose Giao dịch hiện tại có phải của dịch vụ thanh toán (webhook SePay / đối soát) không — chỉ api.begin_service_request('billing') bật cờ này, trong phạm vi giao dịch
-- @sql-object app.is_billing_service
-- @standards SEC-04, ADR-0019 §3
-- @change openspec/changes/add-paywall
create or replace function app.is_billing_service() returns boolean language sql stable set search_path = pg_catalog, app as $$
  select coalesce(current_setting('app.service', true), '') = 'billing'
$$;
