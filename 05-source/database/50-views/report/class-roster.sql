-- @file 05-source/database/50-views/report/class-roster.sql
-- @purpose View đọc cho `get-class-roster`: id học sinh + mã + tổ của lớp — chỉ giáo viên của lớp thấy (ánh xạ id cục bộ → máy chủ khi đồng bộ)
-- @sql-object report.class_roster
-- @standards SQL-09, SEC-04
-- @change openspec/changes/sync-v1
create or replace view report.class_roster as
select st.class_id, st.id as student_id, st.external_code, t.id as team_id, t.name as team_name
from app.students as st
left join app.teams as t on st.team_id = t.id
where st.school_id = app.current_school()
  and exists (select 1 from app.class_teachers as ct where ct.class_id = st.class_id and ct.school_id = app.current_school() and ct.user_id = app.current_user_id());
