-- @file 05-source/database/50-views/report/gifts.sql
-- @purpose View quản trị: các lượt tặng Chapy bó cỏ đã nhận (mới nhất trước) kèm tên người tặng nếu có tài khoản — chỉ platform_admin thấy
-- @sql-object report.gifts
-- @standards SQL-09, SEC-04, ADR-0019
-- @change openspec/changes/add-launch-access
create or replace view report.gifts as
select g.code, g.user_id, g.amount_vnd, g.paid_at, coalesce(lp.display_name, u.name) as learner_name
from app.gifts as g
left join auth."user" as u on u.id = g.user_id
left join app.learner_profiles as lp on lp.user_id = g.user_id
where g.status = 'paid' and app.is_platform_admin()
order by g.paid_at desc;
