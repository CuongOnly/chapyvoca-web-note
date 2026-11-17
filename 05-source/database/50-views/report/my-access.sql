-- @file 05-source/database/50-views/report/my-access.sql
-- @purpose Các khoảng dùng của học viên đang đăng nhập (chưa thu hồi): bắt đầu, hết hạn, NGÀY CUỐI dùng được (giờ VN), còn hiệu lực bây giờ?, số ngày còn lại tính cả hôm nay — server dùng để mở khoá + hiện "Còn N ngày"
-- @sql-object report.my_access
-- @standards SEC-04 (chỉ chính chủ), SQL-06, ADR-0019 §5
-- @change openspec/changes/add-paywall
drop view if exists report.my_access; -- last_day đổi sang chữ YYYY-MM-DD (không lệch múi giờ khi đọc)
create view report.my_access as
select a.id, a.plan_code, a.source, a.starts_at, a.ends_at,
       to_char((a.ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1, 'YYYY-MM-DD') as last_day,
       (a.starts_at <= now() and now() < a.ends_at) as active,
       greatest(((a.ends_at at time zone 'Asia/Ho_Chi_Minh')::date - (now() at time zone 'Asia/Ho_Chi_Minh')::date), 0) as days_left
from app.access_periods as a
where a.user_id = app.current_user_id() and a.revoked_at is null;
