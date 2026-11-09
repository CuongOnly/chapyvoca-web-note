-- @file 05-source/database/50-views/report/league-week.sql
-- @purpose Bảng thi đua tuần này (thứ Hai giờ Việt Nam): chỉ người có XP trong kỳ; tên (null khi ẩn), cấp, bạn là ai, XP, số phần xong, cờ "là tôi" — không id, không email; đọc theo chỉ mục (week)
-- @sql-object report.league_week
-- @standards SEC-01, SEC-04, SQL-06, rule 6 (không danh sách 0 điểm)
-- @change openspec/changes/add-learner-league
create or replace view report.league_week as
select e.name, e.hsk_level, e.persona, e.week_xp as xp, e.sections, coalesce(e.user_id = app.current_user_id(), false) as is_me
from app.league_entries as e
where e.week_start = date_trunc('week', (now() at time zone 'Asia/Ho_Chi_Minh'))::date and e.week_xp > 0;
