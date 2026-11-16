-- @file 05-source/database/20-tables/billing-plans.sql
-- @purpose Bảng app.billing_plans: các gói bán (mã, số tháng, giá VND số nguyên, giá gốc để gạch) + giá do chủ dự án chốt 2026-11-15
-- @sql-object app.billing_plans
-- @standards SQL-03 (CHECK mọi cột), ADR-0019 §1 (tiền = bigint VND)
-- @change openspec/changes/add-paywall
create table app.billing_plans (
  code           text primary key check (code ~ '^[a-z0-9]{2,8}$'),
  months         smallint not null check (months between 1 and 120),
  price_vnd      bigint not null check (price_vnd between 1000 and 100000000),
  list_price_vnd bigint not null,
  sort           smallint not null default 0,
  active         boolean not null default true,
  check (list_price_vnd >= price_vnd)
);
insert into app.billing_plans (code, months, price_vnd, list_price_vnd, sort) values
  ('m1', 1, 89000, 89000, 1), ('m3', 3, 160000, 267000, 2), ('m6', 6, 267000, 534000, 3),
  ('y1', 12, 427000, 1068000, 4), ('y3', 36, 961000, 3204000, 5);
