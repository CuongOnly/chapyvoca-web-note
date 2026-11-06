-- @file 05-source/database/50-views/report/student-calls.sql
-- @purpose View đọc cho hành động `get-student-calls`: số lần mỗi học sinh được gọi + lần gần nhất
-- @sql-object report.student_calls
-- @standards SQL-09
-- @change openspec/changes/db-data-layer
create or replace view report.student_calls as
select st.class_id, st.id as student_id, st.display_name,
       count(e.id)::int as times_called,
       max(e.occurred_at) as last_called_at
from app.students as st
left join report.active_events as e on e.type = 'draw.made' and e.payload->>'studentId' = st.id::text
group by 1, 2, 3;
