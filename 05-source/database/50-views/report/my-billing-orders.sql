-- @file 05-source/database/50-views/report/my-billing-orders.sql
-- @purpose Đơn mua của học viên đang đăng nhập: mã, gói, số tiền, trạng thái, hạn chờ, lúc trả — trang Mua gói hỏi trạng thái theo mã để tự chuyển "Đã mở"
-- @sql-object report.my_billing_orders
-- @standards SEC-04 (chỉ chính chủ), SQL-06
-- @change openspec/changes/add-paywall
create or replace view report.my_billing_orders as
select o.code, o.plan_code, o.months, o.amount_vnd, o.status, o.created_at, o.pay_by, o.paid_at
from app.billing_orders as o
where o.user_id = app.current_user_id();
