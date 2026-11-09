-- @file 05-source/database/50-views/report/league-all.sql
-- @purpose Bảng thi đua mọi lúc: chỉ người có XP trong kỳ; tên (null khi ẩn), cấp, bạn là ai, XP, số phần xong, cờ "là tôi" — không id, không email; đọc theo chỉ mục (all)
-- @sql-object report.league_all
-- @standards SEC-01, SEC-04, SQL-06, rule 6 (không danh sách 0 điểm)
-- @change openspec/changes/add-learner-league
create or replace view report.league_all as
select e.name, e.hsk_level, e.persona, e.total_xp as xp, e.sections, coalesce(e.user_id = app.current_user_id(), false) as is_me
from app.league_entries as e
where e.total_xp > 0;
