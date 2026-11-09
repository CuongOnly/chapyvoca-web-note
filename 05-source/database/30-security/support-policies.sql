-- @file 05-source/database/30-security/support-policies.sql
-- @purpose RLS hỏi đáp: học viên đọc/ghi cuộc + tin của mình, quản trị (phiên admin) đọc/ghi mọi cuộc; bài hướng dẫn: ai cũng đọc bài đã xuất bản, quản trị đọc/ghi tất cả; cài đặt trợ lý: ai cũng đọc, quản trị sửa; quản trị đọc tên hiển thị học viên cho hộp thư
-- @sql-object policies on app.support_threads, app.support_messages, app.help_articles, app.assistant_settings, app.learner_profiles
-- @standards SEC-04, SQL-05
-- @change openspec/changes/add-chapy-assistant
alter table app.support_threads enable row level security;
alter table app.support_threads force row level security;
create policy own_or_admin on app.support_threads for all using (user_id = app.current_user_id() or app.is_platform_admin()) with check (user_id = app.current_user_id() or app.is_platform_admin());
alter table app.support_messages enable row level security;
alter table app.support_messages force row level security;
create policy own_or_admin on app.support_messages for all
  using (app.is_platform_admin() or exists (select 1 from app.support_threads as t where t.id = thread_id and t.user_id = app.current_user_id()))
  with check (app.is_platform_admin() or exists (select 1 from app.support_threads as t where t.id = thread_id and t.user_id = app.current_user_id()));
alter table app.help_articles enable row level security;
alter table app.help_articles force row level security;
create policy read_published on app.help_articles for select using (published or app.is_platform_admin());
create policy admin_write on app.help_articles for all using (app.is_platform_admin()) with check (app.is_platform_admin());
alter table app.assistant_settings enable row level security;
alter table app.assistant_settings force row level security;
create policy read_all on app.assistant_settings for select using (true);
create policy admin_update on app.assistant_settings for update using (app.is_platform_admin()) with check (app.is_platform_admin());
alter table app.assistant_usage enable row level security;
alter table app.assistant_usage force row level security;
create policy own_all on app.assistant_usage for all using (user_id = app.current_user_id()) with check (user_id = app.current_user_id());
create policy admin_read on app.learner_profiles for select using (app.is_platform_admin());
