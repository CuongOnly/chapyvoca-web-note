-- @file 05-source/database/70-migrations/V0005__free-accounts-first-price.sql
-- @purpose Tài khoản miễn phí do quản trị bật (dùng như có gói, không hết hạn, tắt lại được, có lý do) + giá lần mua đầu của gói (m1 = 49 000 ₫ khi tài khoản chưa từng thanh toán) — quyết định chủ dự án 2026-11-17
-- @sql-object app.free_accounts, app.billing_plans.first_price_vnd
-- @standards SQL-03, SEC-04 (RLS: chính chủ đọc, chỉ quản trị ghi), ADR-0019
-- @change openspec/changes/add-paywall
create table app.free_accounts (
  user_id    text primary key check (length(user_id) between 1 and 64),
  reason     text not null check (length(reason) between 3 and 200),
  granted_by text not null check (length(granted_by) between 1 and 64),
  granted_at timestamptz not null default now()
);
alter table app.free_accounts enable row level security;
alter table app.free_accounts force row level security;
create policy own_admin on app.free_accounts for all
  using (user_id = app.current_user_id() or app.is_platform_admin())
  with check (app.is_platform_admin());

alter table app.billing_plans add column first_price_vnd bigint check (first_price_vnd between 1000 and 100000000);
alter table app.billing_plans add constraint billing_plans_first_price check (first_price_vnd is null or first_price_vnd <= price_vnd);
alter table app.billing_plans no force row level security; -- bảng gói chỉ có chính sách đọc: tạm cho chủ bảng ghi giá trong migration này
update app.billing_plans set first_price_vnd = 49000 where code = 'm1';
alter table app.billing_plans force row level security;
