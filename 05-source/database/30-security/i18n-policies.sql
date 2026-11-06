-- @file 05-source/database/30-security/i18n-policies.sql
-- @purpose RLS danh mục bản dịch: chữ giao diện không bí mật → ai cũng đọc; chỉ platform_admin sửa (qua api.*); maint đăng khoá code khi deploy
-- @sql-object policies (i18n)
-- @standards SEC-04, SQL-03
-- @change openspec/changes/add-translation-manager
alter table app.i18n_messages enable row level security;
alter table app.i18n_messages force row level security;
create policy read_all on app.i18n_messages for select using (true);
create policy admin_write on app.i18n_messages for update using (app.is_platform_admin()) with check (app.is_platform_admin());
create policy deploy_write on app.i18n_messages for all using (current_setting('app.deploy', true) = 'on') with check (current_setting('app.deploy', true) = 'on');
