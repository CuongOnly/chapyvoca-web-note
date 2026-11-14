-- @file 05-source/database/30-security/session-log-policies.sql
-- @purpose RLS nhật ký phiên: chỉ quản trị (phiên admin) đọc; ghi chỉ qua hàm api (SECURITY DEFINER) — vai trò app không ghi trực tiếp
-- @sql-object policies on app.session_log
-- @standards SEC-04, SQL-05
-- @change openspec/changes/add-admin-activity
alter table app.session_log enable row level security;
alter table app.session_log force row level security;
-- đọc: phiên quản trị, hoặc bên trong hàm api.session_log_* (SECURITY DEFINER → current_user là chủ hàm classplay_owner) để ON CONFLICT/UPDATE thấy dòng; vai trò khác (app/auth/maint) không đọc được
create policy admin_read on app.session_log for select using (app.is_platform_admin() or pg_has_role(current_user, 'classplay_owner', 'member'));
-- ghi chỉ xảy ra trong hàm api.session_log_* (SECURITY DEFINER, tự kiểm phiên thật); vai trò app không có quyền INSERT/UPDATE trên bảng
create policy log_insert on app.session_log for insert with check (pg_has_role(current_user, 'classplay_owner', 'member'));
create policy log_update on app.session_log for update using (pg_has_role(current_user, 'classplay_owner', 'member')) with check (pg_has_role(current_user, 'classplay_owner', 'member'));
