-- @file 05-source/database/50-views/report/site-settings.sql
-- @purpose View đọc cho `get-site-settings` (công khai): khoá + giá trị đã đặt (mặc định nằm trong code)
-- @sql-object report.site_settings
-- @standards SQL-09
-- @change openspec/changes/add-admin-console
create or replace view report.site_settings as
select s.key, s.value, s.updated_at, s.updated_by from app.site_settings as s;
