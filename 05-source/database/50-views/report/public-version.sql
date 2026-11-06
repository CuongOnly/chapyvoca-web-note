-- @file 05-source/database/50-views/report/public-version.sql
-- @purpose View đọc cho `get-public-version`: phiên bản cài đặt + phiên bản danh mục bản dịch trong MỘT yêu cầu nhỏ (ADR-0013 §6)
-- @sql-object report.public_version
-- @standards SQL-09, ADR-0013 §6
-- @change openspec/changes/add-translation-manager
create or replace view report.public_version as
select s.settings_version, i.i18n_version from report.site_version as s cross join report.i18n_version as i;
