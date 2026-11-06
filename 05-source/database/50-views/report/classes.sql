-- @file 05-source/database/50-views/report/classes.sql
-- @purpose View đọc cho hành động `get-classes`: các lớp của giáo viên hiện tại + sĩ số
-- @sql-object report.classes
-- @standards SQL-09, SEC-04
-- @change openspec/changes/db-data-layer
create or replace view report.classes as
select c.id as class_id, c.name, c.grade_band,
       (select count(*) from app.students as s where s.class_id = c.id)::int as student_count
from app.classes as c
where exists (select 1 from app.class_teachers as t where t.class_id = c.id and t.user_id = app.current_user_id());
