-- @file 05-source/database/50-views/report/session-timeline.sql
-- @purpose View đọc cho hành động `get-session-timeline`: dòng thời gian sự kiện của tiết học
-- @sql-object report.session_timeline
-- @standards SQL-09
-- @change openspec/changes/db-data-layer
create or replace view report.session_timeline as
select session_id, occurred_at, device_id, seq, type, payload
from report.active_events order by session_id, occurred_at, device_id, seq;
