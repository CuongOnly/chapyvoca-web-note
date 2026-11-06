-- @file 05-source/database/20-tables/i18n-messages.sql
-- @purpose Bảng app.i18n_messages: một dòng mỗi khoá giao diện (nguồn code|content), tiếng Việt + tiếng Anh, tham số {x}, trạng thái active|obsolete
-- @sql-object app.i18n_messages
-- @standards SQL-03, SQL-06, ADR-0013 §2
-- @change openspec/changes/add-translation-manager
create table app.i18n_messages (
  key        text primary key check (key ~ '^[a-zA-Z][a-zA-Z0-9_-]{0,40}(\.[a-zA-Z0-9_-]{1,60}){1,8}$'),
  source     text not null check (source in ('code', 'content')),
  vi         text not null check (length(vi) between 1 and 2000),
  en         text not null default '' check (length(en) <= 2000),
  params     text[] not null default '{}',
  status     text not null default 'active' check (status in ('active', 'obsolete')),
  updated_by text not null default 'deploy' check (length(updated_by) between 1 and 64),
  updated_at timestamptz not null default now()
);
create index i18n_messages_missing_idx on app.i18n_messages (key) where en = '' and status = 'active';
