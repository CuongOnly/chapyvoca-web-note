-- @file 05-source/database/50-views/report/admin-schools.sql
-- @purpose View đọc cho `get-admin-schools`: danh sách trường (RLS: platform_admin thấy tất cả)
-- @sql-object report.admin_schools
-- @standards SQL-09, SEC-04
-- @change openspec/changes/add-admin-console
create or replace view report.admin_schools as
select sc.id as school_id, sc.name from app.schools as sc order by sc.name;
