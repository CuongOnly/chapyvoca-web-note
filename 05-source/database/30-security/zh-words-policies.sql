-- @file 05-source/database/30-security/zh-words-policies.sql
-- @purpose RLS từ điển do admin thêm: nội dung học không bí mật → ai cũng đọc; chỉ platform_admin ghi/xoá (qua api.*)
-- @sql-object policies (zh_words)
-- @standards SEC-04, SQL-03
-- @change openspec/changes/zh-learning-plus
alter table app.zh_words enable row level security;
alter table app.zh_words force row level security;
create policy read_all on app.zh_words for select using (true);
create policy admin_insert on app.zh_words for insert with check (app.is_platform_admin());
create policy admin_update on app.zh_words for update using (app.is_platform_admin()) with check (app.is_platform_admin());
create policy admin_delete on app.zh_words for delete using (app.is_platform_admin());
