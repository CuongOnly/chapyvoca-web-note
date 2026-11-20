-- @file 05-source/database/50-views/report/app-ratings.sql
-- @purpose View quản trị: đánh giá 5 sao của học viên (mới nhất trước) kèm tên hiển thị nếu có tài khoản — chỉ platform_admin thấy (RLS của bảng)
-- @sql-object report.app_ratings
-- @standards SQL-09, SEC-04
-- @change openspec/changes/add-launch-access
create or replace view report.app_ratings as
select r.id, r.stars, r.comment, r.context, r.created_at, coalesce(lp.display_name, u.name) as learner_name
from app.app_ratings as r
left join auth."user" as u on u.id = r.user_id
left join app.learner_profiles as lp on lp.user_id = r.user_id
where app.is_platform_admin()
order by r.created_at desc;
