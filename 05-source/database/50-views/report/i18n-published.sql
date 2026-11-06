-- @file 05-source/database/50-views/report/i18n-published.sql
-- @purpose View đọc công khai: bản dịch tiếng Anh đã có của các khoá đang dùng (client tải khi phiên bản đổi, ADR-0013 §3)
-- @sql-object report.i18n_published
-- @standards SQL-09, ADR-0013 §3
-- @change openspec/changes/add-translation-manager
create or replace view report.i18n_published as
select m.key, m.en from app.i18n_messages as m where m.status = 'active' and m.en <> '';
