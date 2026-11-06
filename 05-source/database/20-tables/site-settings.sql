-- @file 05-source/database/20-tables/site-settings.sql
-- @purpose Bảng app.site_settings: cài đặt toàn trang (một dòng mỗi khoá, giá trị đã kiểm bởi registry ở server); không theo trường
-- @sql-object app.site_settings
-- @standards SQL-03, SQL-06, ADR-0013
-- @change openspec/changes/add-admin-console
create table app.site_settings (
  key        text primary key check (key ~ '^[a-z][a-zA-Z0-9]{0,40}(\.[a-z][a-zA-Z0-9]{0,40}){1,3}$'),
  value      jsonb not null check (pg_column_size(value) <= 8192),
  updated_by text not null check (length(updated_by) between 1 and 64),
  updated_at timestamptz not null default now()
);
