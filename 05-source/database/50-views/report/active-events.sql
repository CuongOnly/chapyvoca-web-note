-- @file 05-source/database/50-views/report/active-events.sql
-- @purpose Sự kiện trừ những cái đã bị override.applied huỷ (nền cho các view khác)
-- @sql-object report.active_events
-- @standards SQL-09
-- @change openspec/changes/db-data-layer
create or replace view report.active_events as
select e.id, e.school_id, e.session_id, e.device_id, e.seq, e.type, e.payload, e.occurred_at, e.recorded_at
from app.events as e
where not exists (
  select 1 from app.events as o
  where o.type = 'override.applied' and o.session_id = e.session_id
    and o.payload->'target'->>'deviceId' = e.device_id and (o.payload->'target'->>'seq')::bigint = e.seq);
