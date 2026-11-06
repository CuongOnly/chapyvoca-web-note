-- @file 05-source/database/70-migrations/V0001__i18n-deploy-policy.sql
-- @purpose Siết RLS danh mục bản dịch: quyền ghi lúc deploy dựa vào VAI TRÒ đăng nhập (classplay_maint), không dựa vào biến app.deploy mà vai trò nào cũng tự đặt được (review add-translation-manager)
-- @sql-object policy deploy_write on app.i18n_messages
-- @standards SEC-22, SQL-03
-- @change openspec/changes/add-translation-manager
drop policy deploy_write on app.i18n_messages;
-- Phiên deploy = đăng nhập bằng classplay_maint, hoặc superuser (vốn đã toàn quyền).
create function app.is_deploy_session() returns boolean language sql stable security definer set search_path = pg_catalog as
$$ select session_user = 'classplay_maint' or coalesce((select r.rolsuper from pg_catalog.pg_roles as r where r.rolname = session_user), false) $$;
revoke all on function app.is_deploy_session() from public;
create policy deploy_write on app.i18n_messages for all
using (app.is_deploy_session()) with check (app.is_deploy_session());
