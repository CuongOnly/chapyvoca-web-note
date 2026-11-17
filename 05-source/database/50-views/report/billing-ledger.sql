-- @file 05-source/database/50-views/report/billing-ledger.sql
-- @purpose Sổ giao dịch cho quản trị: mọi giao dịch ngân hàng (vào/ra) + kết quả khớp, đơn (mã, gói, số tiền phải trả, chênh lệch), người mua (tên, email ĐÃ CHE), khoảng dùng được mở (từ, ngày cuối) — chỉ phiên quản trị
-- @sql-object report.billing_ledger
-- @standards SEC-01 (email che), SEC-04, SQL-06, ADR-0019 §7
-- @change openspec/changes/add-paywall
drop view if exists report.billing_ledger; -- last_day đổi sang chữ YYYY-MM-DD
create view report.billing_ledger as
select t.id, t.received_at, t.bank_time, t.direction, t.amount_vnd, t.outcome, t.code, t.content, t.description,
       t.gateway, t.account_number, t.reference_code,
       o.plan_code, o.amount_vnd as order_amount_vnd, (t.amount_vnd - o.amount_vnd) as difference_vnd, o.created_at as ordered_at,
       u.id as user_key, coalesce(lp.display_name, u.name) as buyer_name,
       left(u.email, 1) || '***@' || split_part(u.email, '@', 2) as masked_email,
       a.starts_at, to_char((a.ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1, 'YYYY-MM-DD') as last_day
from app.bank_transactions as t
left join app.billing_orders as o on o.id = t.order_id
left join auth."user" as u on u.id = o.user_id
left join app.learner_profiles as lp on lp.user_id = o.user_id
left join app.access_periods as a on a.order_id = o.id and t.outcome in ('matched', 'overpaid')
where app.is_platform_admin();
