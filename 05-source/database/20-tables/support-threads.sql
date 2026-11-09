-- @file 05-source/database/20-tables/support-threads.sql
-- @purpose Cuộc hỏi đáp của học viên (với trợ lý Chapy + người hỗ trợ): trạng thái mở / cần người / đã xử lý, cờ chưa đọc hai phía, mốc tin cuối — một học viên nhiều cuộc
-- @sql-object app.support_threads
-- @standards SQL-03, SEC-04, ADR-0018
-- @change openspec/changes/add-chapy-assistant
create table app.support_threads (
  id              uuid primary key default gen_random_uuid(),
  user_id         text not null check (length(user_id) between 1 and 64),
  title           text not null check (length(title) between 1 and 120),
  status          text not null default 'open' check (status in ('open', 'needs_human', 'handled')),
  unread_admin    boolean not null default false,
  unread_user     boolean not null default false,
  created_at      timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);
create index support_threads_user_idx on app.support_threads (user_id, last_message_at desc);
create index support_threads_recent_idx on app.support_threads (last_message_at desc);
create index support_threads_inbox_idx on app.support_threads (status, last_message_at desc);
