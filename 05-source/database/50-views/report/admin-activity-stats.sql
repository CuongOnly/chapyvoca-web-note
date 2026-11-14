-- @file 05-source/database/50-views/report/admin-activity-stats.sql
-- @purpose Số liệu tổng cho quản trị: đang trực tuyến (phiên mở, hoạt động < 5 phút), tổng tài khoản, học viên, đăng ký mới hôm nay / 7 ngày (giờ Việt Nam), phiên hôm nay
-- @sql-object report.admin_activity_stats
-- @standards SEC-01 (email che, không IP), SEC-04 (chỉ phiên quản trị), SQL-06
-- @change openspec/changes/add-admin-activity
create or replace view report.admin_activity_stats as
select (select count(distinct l.user_id) from app.session_log as l where l.ended_at is null and l.last_seen_at > now() - interval '5 minutes')::integer as online,
       (select count(*) from auth."user")::integer as users,
       (select count(*) from auth."user" where role = 'learner')::integer as learners,
       (select count(*) from auth."user" where "createdAt" >= (date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'))::integer as new_today,
       (select count(*) from auth."user" where "createdAt" >= now() - interval '7 days')::integer as new_7d,
       (select count(*) from app.session_log where started_at >= (date_trunc('day', now() at time zone 'Asia/Ho_Chi_Minh') at time zone 'Asia/Ho_Chi_Minh'))::integer as sessions_today
where app.is_platform_admin();
