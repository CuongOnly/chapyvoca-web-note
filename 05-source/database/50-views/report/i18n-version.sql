-- @file 05-source/database/50-views/report/i18n-version.sql
-- @purpose View đọc cho `get-public-version`: phiên bản danh mục bản dịch (ms của lần đổi cuối + số dòng)
-- @sql-object report.i18n_version
-- @standards SQL-09, ADR-0013 §6
-- @change openspec/changes/add-translation-manager
create or replace view report.i18n_version as
select coalesce((extract(epoch from max(m.updated_at)) * 1000)::bigint, 0) + count(*) as i18n_version
from app.i18n_messages as m;
