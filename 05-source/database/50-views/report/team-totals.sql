-- @file 05-source/database/50-views/report/team-totals.sql
-- @purpose View đọc cho hành động `get-team-totals`: tổng điểm mỗi tổ mỗi tiết (đã trừ sự kiện bị hoàn tác)
-- @sql-object report.team_totals
-- @standards SQL-09
-- @change openspec/changes/db-data-layer
create or replace view report.team_totals as
select s.class_id, e.session_id, t.id as team_id, t.name as team_name,
       sum((e.payload->>'points')::int)::int as points
from report.active_events as e
inner join app.class_sessions as s on e.session_id = s.id
inner join app.teams as t on t.id = (e.payload->>'teamId')::uuid
where e.type = 'points.awarded'
group by 1, 2, 3, 4;
