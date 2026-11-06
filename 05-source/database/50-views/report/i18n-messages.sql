-- @file 05-source/database/50-views/report/i18n-messages.sql
-- @purpose View đọc cho trang bản dịch (quản trị): mọi khoá + trạng thái
-- @sql-object report.i18n_messages
-- @standards SQL-09
-- @change openspec/changes/add-translation-manager
create or replace view report.i18n_messages as
select m.key, m.source, m.vi, m.en, m.params, m.status, m.updated_by, m.updated_at from app.i18n_messages as m;
