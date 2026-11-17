-- @file 05-source/database/70-migrations/V0006__learner-progress.sql
-- @purpose Tiến độ học của học viên trên tài khoản (đổi máy vẫn giữ "đã học" — quyết định chủ dự án 2026-11-17): mỗi dòng = một mục (từ vựng / mẫu câu / ngữ pháp / bài đọc) với trạng thái SRS, số lần ôn, số lần ĐÚNG, mốc thời gian (ms), sao; RLS: chỉ chính chủ đọc, ghi qua api.learner_save_progress
-- @sql-object app.learner_progress
-- @standards SQL-03, SEC-04 (RLS chính chủ), ADR-0017
-- @change openspec/changes/add-progress-sync
create table app.learner_progress (
  user_id       text not null check (length(user_id) between 1 and 64),
  kind          text not null check (kind in ('vocab', 'sentence', 'grammar', 'reading')),
  item_id       integer not null check (item_id between 0 and 999999999),
  status        text not null check (status in ('new', 'learning', 'memorized', 'needs_review')),
  reviews       integer not null check (reviews between 0 and 1000000),
  correct       integer not null check (correct between 0 and 1000000),
  interval_days integer not null check (interval_days between 0 and 3650),
  last_at       bigint check (last_at >= 0),
  due_at        bigint check (due_at >= 0),
  flagged       boolean not null default false,
  updated_at    timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);
create index learner_progress_updated_idx on app.learner_progress (user_id, updated_at);
alter table app.learner_progress enable row level security;
alter table app.learner_progress force row level security;
create policy own_select on app.learner_progress for select using (user_id = app.current_user_id());
create policy own_write on app.learner_progress for insert with check (user_id = app.current_user_id());
create policy own_update on app.learner_progress for update using (user_id = app.current_user_id()) with check (user_id = app.current_user_id());
