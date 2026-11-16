-- @file 05-source/database/20-tables/billing-orders.sql
-- @purpose Bảng app.billing_orders: đơn mua gói của học viên — mã chuyển khoản duy nhất CV+8 ký tự, CHỤP giá + số tháng lúc tạo (đổi giá sau không ảnh hưởng), hạn chờ 24 giờ, trạng thái chờ/đã trả
-- @sql-object app.billing_orders
-- @standards SQL-03, SQL-05, ADR-0019 §1–2
-- @change openspec/changes/add-paywall
create table app.billing_orders (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique check (code ~ '^CV[0-9A-HJKMNP-TV-Z]{8}$'),
  user_id    text not null check (length(user_id) between 1 and 64),
  plan_code  text not null references app.billing_plans (code),
  months     smallint not null check (months between 1 and 120),
  amount_vnd bigint not null check (amount_vnd between 1000 and 100000000),
  status     text not null default 'pending' check (status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  pay_by     timestamptz not null,
  paid_at    timestamptz,
  check ((status = 'paid') = (paid_at is not null))
);
create index billing_orders_user_idx on app.billing_orders (user_id, created_at desc);
