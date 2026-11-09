-- @file 05-source/database/20-tables/help-articles.sql
-- @purpose Bài hướng dẫn do quản trị viết (cách dùng web, HSK 3.0, tài khoản…) — nguồn tri thức của trợ lý Chapy cùng các gói học; chỉ bài đã xuất bản được dùng
-- @sql-object app.help_articles
-- @standards SQL-03, ADR-0018
-- @change openspec/changes/add-chapy-assistant
create table app.help_articles (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(title) between 2 and 160),
  body       text not null check (length(body) between 1 and 20000),
  published  boolean not null default false,
  updated_by text not null check (length(updated_by) between 1 and 64),
  updated_at timestamptz not null default now()
);
