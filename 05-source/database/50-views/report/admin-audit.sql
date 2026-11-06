-- @file 05-source/database/50-views/report/admin-audit.sql
-- @purpose View đọc cho `get-admin-audit`: nhật ký quản trị (RLS: chỉ platform_admin thấy)
-- @sql-object report.admin_audit
-- @standards SQL-09, SEC-04
-- @change openspec/changes/add-admin-console
create or replace view report.admin_audit as
select a.id, a.actor, a.action, a.target, a.detail, a.at from app.admin_audit as a order by a.id desc;
