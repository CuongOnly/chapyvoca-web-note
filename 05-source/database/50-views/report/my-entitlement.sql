-- @file 05-source/database/50-views/report/my-entitlement.sql
-- @purpose Quyền dùng nội dung trả phí của học viên đang đăng nhập (MỘT dòng): miễn phí do quản trị bật?, có khoảng dùng còn hiệu lực bây giờ?, mở khoá = một trong hai; còn được giá lần mua đầu (chưa từng có đơn đã trả)? — server dùng để phục vụ gói HSK 3+ và hiện giá 49k
-- @sql-object report.my_entitlement
-- @standards SEC-04 (chỉ chính chủ), SQL-06, ADR-0019 §5
-- @change openspec/changes/add-paywall
create or replace view report.my_entitlement as
select f.free, a.active, (f.free or a.active) as unlocked, not o.paid_before as first_purchase
from (select exists (select 1 from app.free_accounts as x where x.user_id = app.current_user_id()) as free) as f,
     (select exists (select 1 from app.access_periods as p where p.user_id = app.current_user_id() and p.revoked_at is null and p.starts_at <= now() and now() < p.ends_at) as active) as a,
     (select exists (select 1 from app.billing_orders as b where b.user_id = app.current_user_id() and b.status = 'paid') as paid_before) as o
where app.current_user_id() is not null;
