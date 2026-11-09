-- @file 05-source/database/20-tables/support-messages.sql
-- @purpose Tin nhắn trong một cuộc hỏi đáp: vai trò (học viên / trợ lý AI / người hỗ trợ), nội dung chữ thường, nguồn trích dẫn của trợ lý (≤ 6 mục {kind,label,href})
-- @sql-object app.support_messages
-- @standards SQL-03, SEC-04, ADR-0018
-- @change openspec/changes/add-chapy-assistant
create table app.support_messages (
  id         bigint generated always as identity primary key,
  thread_id  uuid not null references app.support_threads (id) on delete cascade,
  role       text not null check (role in ('user', 'assistant', 'admin')),
  body       text not null check (length(body) between 1 and 4000),
  sources    jsonb not null default '[]' check (jsonb_typeof(sources) = 'array' and jsonb_array_length(sources) <= 6),
  created_at timestamptz not null default now()
);
create index support_messages_thread_idx on app.support_messages (thread_id, id);
create index support_messages_day_idx on app.support_messages (created_at) where role = 'assistant';
