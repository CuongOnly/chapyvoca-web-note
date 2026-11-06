-- @file 05-source/database/40-functions/app/assert-platform-admin.sql
-- @purpose Trợ giúp nội bộ app.assert_platform_admin(): ném 42501 nếu không phải platform_admin
-- @sql-object app.assert_platform_admin()
-- @standards SEC-04, SQL-05
-- @change openspec/changes/add-admin-console
create or replace function app.assert_platform_admin() returns void language plpgsql stable as $$
begin
  if not app.is_platform_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
end $$;
