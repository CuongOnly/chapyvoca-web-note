-- @file 05-source/database/40-functions/app/is-platform-admin.sql
-- @purpose Trợ giúp nội bộ app.is_platform_admin(): người dùng của yêu cầu là platform_admin ĐÃ bật TOTP (đọc thẳng auth.user — không tin cờ từ client)
-- @sql-object app.is_platform_admin()
-- @standards SEC-04, SQL-05
-- @change openspec/changes/add-admin-console
create or replace function app.is_platform_admin() returns boolean language sql stable security definer set search_path = pg_catalog, app as
$$ select coalesce(current_setting('app.admin', true) = 'on', false) and exists (
     select 1 from auth."user" as u
     where u.id = app.current_user_id() and u.role = 'platform_admin' and u."twoFactorEnabled") $$;
