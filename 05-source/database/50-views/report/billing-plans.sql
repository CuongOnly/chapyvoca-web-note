-- @file 05-source/database/50-views/report/billing-plans.sql
-- @purpose Các gói đang bán (công khai) cho trang Mua gói: mã, số tháng, giá, giá gốc, giá mỗi tháng làm tròn xuống đồng, giá lần mua đầu (null = không ưu đãi) (chỉ để hiển thị; tiền thu = price_vnd)
-- @sql-object report.billing_plans
-- @standards SQL-06, ADR-0019 §1
-- @change openspec/changes/add-paywall
create or replace view report.billing_plans as
select p.code, p.months, p.price_vnd, p.list_price_vnd, (p.price_vnd / p.months) as per_month_vnd, p.sort, p.first_price_vnd
from app.billing_plans as p where p.active;
