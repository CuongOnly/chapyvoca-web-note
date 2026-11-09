-- @file 05-source/database/20-tables/assistant-settings.sql
-- @purpose Cài đặt trợ lý Chapy (một dòng): bật/tắt, model Gemini, hướng dẫn thêm của quản trị, hạn mức câu trả lời AI mỗi học viên mỗi ngày — KHÔNG chứa khoá API (khoá chỉ ở biến môi trường)
-- @sql-object app.assistant_settings
-- @standards SQL-03, SEC-11 (bí mật không vào CSDL), ADR-0018
-- @change openspec/changes/add-chapy-assistant
create table app.assistant_settings (
  id          smallint primary key default 1 check (id = 1),
  enabled     boolean not null default true,
  model       text not null default 'gemini-flash-latest' check (model ~ '^[a-z0-9.-]{1,60}$'),
  extra       text not null default '' check (length(extra) <= 2000),
  daily_quota integer not null default 20 check (daily_quota between 1 and 200),
  updated_by  text,
  updated_at  timestamptz not null default now()
);
insert into app.assistant_settings (id) values (1);
