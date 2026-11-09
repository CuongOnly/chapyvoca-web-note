-- @file 05-source/database/30-security/learner-league-policies.sql
-- @purpose RLS cho XP + phần đã xong + hồ sơ: học viên chỉ GHI dòng của mình; ĐỌC được mọi dòng để view bảng thi đua tổng hợp (vai trò app không có quyền bảng — chỉ đọc qua report.*; report.learner_profile tự lọc chính chủ)
-- @sql-object policies on app.learner_xp, app.learner_sections, app.learner_profiles
-- @standards SEC-04, SQL-05
-- @change openspec/changes/add-learner-league
alter table app.learner_xp enable row level security;
alter table app.learner_xp force row level security;
create policy league_read on app.learner_xp for select using (true);
create policy own_insert on app.learner_xp for insert with check (user_id = app.current_user_id());
alter table app.learner_sections enable row level security;
alter table app.learner_sections force row level security;
create policy league_read on app.learner_sections for select using (true);
create policy own_insert on app.learner_sections for insert with check (user_id = app.current_user_id());
create policy league_read on app.learner_profiles for select using (true);
