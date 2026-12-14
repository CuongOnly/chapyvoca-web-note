-- @file 05-source/database/70-migrations/V0014__learner-privacy-rights.sql
-- @purpose Bằng chứng đồng ý xử lý dữ liệu cá nhân của học viên (Luật BVDLCN 91/2025/QH15 & NĐ 356/2025/NĐ-CP) + chính sách RLS cho phép chính học viên xoá dữ liệu của mình qua api.learner_delete_account
-- @sql-object app.user_consents
-- @standards SQL-03, SEC-04 (RLS chính chủ)
-- @change openspec/changes/add-learner-privacy-rights
create table if not exists app.user_consents (
  id             bigserial primary key,
  user_id        text not null check (length(user_id) between 1 and 64),
  purpose        text not null check (purpose in ('account', 'support')),
  policy_version text not null check (length(policy_version) between 1 and 32),
  consented_at   timestamptz not null default now()
);
create index if not exists user_consents_user_idx on app.user_consents (user_id, consented_at desc);
alter table app.user_consents enable row level security;
alter table app.user_consents force row level security;
drop policy if exists own_select on app.user_consents;
drop policy if exists own_insert on app.user_consents;
drop policy if exists own_delete on app.user_consents;
create policy own_select on app.user_consents for select using (user_id = app.current_user_id());
create policy own_insert on app.user_consents for insert with check (user_id = app.current_user_id());
create policy own_delete on app.user_consents for delete using (user_id = app.current_user_id());

-- Cho phép chính chủ xoá dữ liệu của mình qua api.learner_delete_account (mọi bảng có force row level security)
drop policy if exists own_delete on app.learner_profiles;
create policy own_delete on app.learner_profiles for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.league_entries;
create policy own_delete on app.league_entries for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.learner_xp;
create policy own_delete on app.learner_xp for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.learner_sections;
create policy own_delete on app.learner_sections for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.learner_progress;
create policy own_delete on app.learner_progress for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.learner_kept_levels;
create policy own_delete on app.learner_kept_levels for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.support_threads;
create policy own_delete on app.support_threads for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.assistant_usage;
create policy own_delete on app.assistant_usage for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.session_log;
create policy own_delete on app.session_log for delete using (user_id = app.current_user_id());
drop policy if exists own_delete on app.free_accounts;
create policy own_delete on app.free_accounts for delete using (user_id = app.current_user_id());
