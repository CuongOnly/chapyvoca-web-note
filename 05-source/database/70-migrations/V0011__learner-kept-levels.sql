-- @file 05-source/database/70-migrations/V0011__learner-kept-levels.sql
-- @purpose Cấp HSK học viên đã học xong 100% TRONG thời gian có gói (chủ dự án 2026-11-27): gói hết hạn vẫn giữ mở đủ nội dung các cấp này; mỗi dòng gắn với khoảng gói đã sinh ra nó (period_id) — khoảng đó bị thu hồi (hoàn tiền / cấp nhầm) thì cấp giữ mất hiệu lực; ghi qua api.learner_keep_level; RLS: chỉ chính chủ
-- @sql-object app.learner_kept_levels
-- @standards SQL-03, SQL-05 (ghi một lần), SEC-04 (RLS chính chủ, thu hồi theo khoảng gói), ADR-0019
-- @change openspec/changes/add-kept-levels
create table app.learner_kept_levels (
  user_id   text not null check (length(user_id) between 1 and 64),
  hsk_level text not null check (hsk_level in ('3', '4', '5', '6', '7-9')),
  period_id bigint not null references app.access_periods (id),
  kept_at   timestamptz not null default now(),
  primary key (user_id, hsk_level)
);
create index learner_kept_levels_period_idx on app.learner_kept_levels (period_id);
alter table app.learner_kept_levels enable row level security;
alter table app.learner_kept_levels force row level security;
create policy own_select on app.learner_kept_levels for select using (user_id = app.current_user_id());
create policy own_insert on app.learner_kept_levels for insert with check (user_id = app.current_user_id());
create policy own_update on app.learner_kept_levels for update using (user_id = app.current_user_id()) with check (user_id = app.current_user_id());
