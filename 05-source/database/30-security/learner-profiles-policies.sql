-- @file 05-source/database/30-security/learner-profiles-policies.sql
-- @purpose RLS hồ sơ học viên: chỉ chính chủ (app.user_id của giao dịch) đọc/ghi dòng của mình; vai trò app không ghi trực tiếp (chỉ qua api.learner_save_profile)
-- @sql-object policies on app.learner_profiles
-- @standards SEC-04, SQL-05
-- @change openspec/changes/add-google-sign-in
alter table app.learner_profiles enable row level security;
alter table app.learner_profiles force row level security;
create policy own_select on app.learner_profiles for select using (user_id = app.current_user_id());
create policy own_insert on app.learner_profiles for insert with check (user_id = app.current_user_id());
create policy own_update on app.learner_profiles for update using (user_id = app.current_user_id()) with check (user_id = app.current_user_id());
