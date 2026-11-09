-- @file 05-source/database/50-views/report/help-articles.sql
-- @purpose Bài hướng dẫn: mọi người thấy bài đã xuất bản, quản trị thấy tất cả (RLS)
-- @sql-object report.help_articles
-- @standards SEC-01 (không email/id người dùng), SEC-04, SQL-06
-- @change openspec/changes/add-chapy-assistant
create or replace view report.help_articles as
select a.id, a.title, a.body, a.published, a.updated_at from app.help_articles as a;
