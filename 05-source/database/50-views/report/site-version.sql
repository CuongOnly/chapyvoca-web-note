-- @file 05-source/database/50-views/report/site-version.sql
-- @purpose View đọc cho `get-public-version`: phiên bản cài đặt (ms của lần đổi cuối) — một số nhỏ để client biết khi nào tải lại
-- @sql-object report.site_version
-- @standards SQL-09, ADR-0013 §6
-- @change openspec/changes/add-admin-console
create or replace view report.site_version as
select coalesce((extract(epoch from max(s.updated_at)) * 1000)::bigint, 0) + count(*) as settings_version
from app.site_settings as s;
