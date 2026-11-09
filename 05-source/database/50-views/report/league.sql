-- @file 05-source/database/50-views/report/league.sql
-- @purpose Bảng thi đua công khai: mỗi học viên có hồ sơ → tên (null khi ẩn tên), cấp, bạn là ai, XP tuần này (thứ Hai theo giờ Việt Nam), XP tổng, số phần đã xong, cờ "là tôi"; không có email, không có id
-- @sql-object report.league
-- @standards SEC-01 (không S1), SEC-04, SQL-06 (view chỉ đọc), rule 6
-- @change openspec/changes/add-learner-league
create or replace view report.league as
select case when p.hide_name then null else p.display_name end as name,
       p.hsk_level, p.persona,
       coalesce(sum(x.xp) filter (where x.day >= date_trunc('week', (now() at time zone 'Asia/Ho_Chi_Minh'))::date), 0)::integer as week_xp,
       coalesce(sum(x.xp), 0)::integer as total_xp,
       (select count(*) from app.learner_sections as s where s.user_id = p.user_id)::integer as sections,
       coalesce(p.user_id = app.current_user_id(), false) as is_me
from app.learner_profiles as p
left join app.learner_xp as x on x.user_id = p.user_id
group by p.user_id, p.display_name, p.hide_name, p.hsk_level, p.persona;
