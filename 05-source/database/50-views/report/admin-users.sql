-- @file 05-source/database/50-views/report/admin-users.sql
-- @purpose Người đã đăng ký cho quản trị: tên hiển thị/tên, email ĐÃ CHE (a***@miền), vai trò, trình độ + đối tượng (học viên), có liên kết Google, ngày đăng ký, hoạt động gần nhất, số phiên, đang trực tuyến, dùng miễn phí?, ngày cuối gói còn hạn
-- @sql-object report.admin_users
-- @standards SEC-01 (email che, không IP), SEC-04 (chỉ phiên quản trị), SQL-06
-- @change openspec/changes/add-admin-activity
create or replace view report.admin_users as
select u.id as user_key, coalesce(p.display_name, u.name) as name,
       left(u.email, 1) || '***@' || split_part(u.email, '@', 2) as masked_email,
       u.role, p.hsk_level, p.persona, u."createdAt" as created_at,
       exists (select 1 from auth.account as a where a."userId" = u.id and a."providerId" = 'google') as google,
       (select max(l.last_seen_at) from app.session_log as l where l.user_id = u.id) as last_seen_at,
       (select count(*) from app.session_log as l where l.user_id = u.id)::integer as sessions,
       exists (select 1 from app.session_log as l where l.user_id = u.id and l.ended_at is null and l.last_seen_at > now() - interval '5 minutes') as online,
       exists (select 1 from app.free_accounts as f where f.user_id = u.id) as free,
       (select to_char(max((a.ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1), 'YYYY-MM-DD') from app.access_periods as a where a.user_id = u.id and a.revoked_at is null and a.ends_at > now()) as access_last_day
from auth."user" as u
left join app.learner_profiles as p on p.user_id = u.id
where app.is_platform_admin();
