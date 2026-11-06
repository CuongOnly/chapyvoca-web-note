-- @file 05-source/database/30-security/admin-policies.sql
-- @purpose RLS cho dữ liệu quản trị: cài đặt ai cũng đọc được (công khai), nhật ký chỉ platform_admin đọc và chỉ-thêm; platform_admin xem được danh sách trường
-- @sql-object policies (admin)
-- @standards SEC-04, SQL-03, ADR-0013
-- @change openspec/changes/add-admin-console
alter table app.site_settings enable row level security;
alter table app.site_settings force row level security;
create policy read_all on app.site_settings for select using (true);
create policy admin_write on app.site_settings for all using (app.is_platform_admin()) with check (app.is_platform_admin());
alter table app.admin_audit enable row level security;
alter table app.admin_audit force row level security;
create policy admin_read on app.admin_audit for select using (app.is_platform_admin());
create policy admin_insert on app.admin_audit for insert with check (app.is_platform_admin());
create policy admin_read on app.schools for select using (app.is_platform_admin());
create policy admin_insert on app.schools for insert with check (app.is_platform_admin());
-- Nhật ký quản trị chỉ-thêm (dùng chung trigger của app.events).
create trigger admin_audit_append_only before update or delete or truncate on app.admin_audit
  for each statement execute function app.events_guard();
