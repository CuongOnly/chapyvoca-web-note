-- @file 05-source/database/30-security/learner-league-policies.sql
-- @purpose RLS thi đua: XP + phần xong chỉ chính chủ đọc/ghi (trần XP ngày đọc tổng của mình); bảng công khai league_entries ai cũng đọc (chỉ có cột công khai), ghi chỉ dòng của chính mình qua hàm api; hồ sơ học viên KHÔNG mở đọc
-- @sql-object policies on app.learner_xp, app.learner_sections, app.league_entries
-- @standards SEC-04, SQL-05
-- @change openspec/changes/add-learner-league
alter table app.learner_xp enable row level security;
alter table app.learner_xp force row level security;
create policy own_select on app.learner_xp for select using (user_id = app.current_user_id());
create policy own_insert on app.learner_xp for insert with check (user_id = app.current_user_id());
alter table app.learner_sections enable row level security;
alter table app.learner_sections force row level security;
create policy own_select on app.learner_sections for select using (user_id = app.current_user_id());
create policy own_insert on app.learner_sections for insert with check (user_id = app.current_user_id());
alter table app.league_entries enable row level security;
alter table app.league_entries force row level security;
create policy public_read on app.league_entries for select using (true);
create policy own_insert on app.league_entries for insert with check (user_id = app.current_user_id());
create policy own_update on app.league_entries for update using (user_id = app.current_user_id()) with check (user_id = app.current_user_id());
