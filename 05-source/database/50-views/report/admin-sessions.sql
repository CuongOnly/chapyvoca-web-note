-- @file 05-source/database/50-views/report/admin-sessions.sql
-- @purpose Lịch sử phiên cho quản trị: tên hiển thị (học viên) hoặc tên tài khoản, vai trò, cách đăng nhập, bắt đầu, kết thúc, thời lượng (giây — tới lúc kết thúc hoặc lần hoạt động cuối), trạng thái (online < 5 phút / đã đăng xuất / hết phiên)
-- @sql-object report.admin_sessions
-- @standards SEC-01 (email che, không IP), SEC-04 (chỉ phiên quản trị), SQL-06
-- @change openspec/changes/add-admin-activity
create or replace view report.admin_sessions as
select l.id, coalesce(p.display_name, u.name, 'Người dùng') as name, l.role, l.method, l.started_at, l.ended_at, l.last_seen_at,
       extract(epoch from (coalesce(l.ended_at, l.last_seen_at) - l.started_at))::integer as seconds,
       case when l.ended_at is not null then 'signout' when l.last_seen_at > now() - interval '5 minutes' then 'online' else 'idle' end as state
from app.session_log as l
join auth."user" as u on u.id = l.user_id
left join app.learner_profiles as p on p.user_id = l.user_id
where app.is_platform_admin();
