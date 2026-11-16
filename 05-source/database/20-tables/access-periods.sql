-- @file 05-source/database/20-tables/access-periods.sql
-- @purpose Bảng app.access_periods: khoảng thời gian học viên được dùng nội dung trả phí — mua (mỗi đơn tối đa một khoảng) hoặc admin cấp; [starts_at, ends_at) theo đồng hồ CSDL; anchor_date + anchor_months giữ mốc tháng lịch khi gia hạn nối tiếp (không trôi ngày cuối tháng); thu hồi phải có lý do
-- @sql-object app.access_periods
-- @standards SQL-03, SQL-11, ADR-0019 §5
-- @change openspec/changes/add-paywall
create table app.access_periods (
  id            bigint generated always as identity primary key,
  user_id       text not null check (length(user_id) between 1 and 64),
  order_id      uuid unique references app.billing_orders (id),
  plan_code     text references app.billing_plans (code),
  source        text not null check (source in ('purchase', 'grant')),
  starts_at     timestamptz not null,
  ends_at       timestamptz not null,
  anchor_date   date not null,
  anchor_months integer not null check (anchor_months between 0 and 1200),
  created_by    text check (length(created_by) between 1 and 64),
  reason        text check (length(reason) between 3 and 200),
  created_at    timestamptz not null default now(),
  revoked_at    timestamptz,
  revoke_reason text check (length(revoke_reason) between 3 and 200),
  check (ends_at > starts_at),
  check ((source = 'purchase') = (order_id is not null)),
  check ((revoked_at is null) = (revoke_reason is null))
);
create index access_periods_user_idx on app.access_periods (user_id, ends_at desc);
