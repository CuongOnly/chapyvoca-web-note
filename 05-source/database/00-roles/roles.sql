-- @file 05-source/database/00-roles/roles.sql
-- @purpose Vai trò cụm: owner (không BYPASSRLS), migrator, app, maint — DBA chạy một lần (pnpm db:apply --roles); KHÔNG có mật khẩu ở đây
-- @sql-object roles
-- @standards SEC-10, SQL-01
-- @change openspec/changes/db-data-layer
-- Mật khẩu đặt ngoài repo: ALTER ROLE classplay_app PASSWORD '...' từ trình quản lý bí mật.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'classplay_owner') then create role classplay_owner nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'classplay_migrator') then create role classplay_migrator login in role classplay_owner; end if;
  if not exists (select 1 from pg_roles where rolname = 'classplay_app') then create role classplay_app login; end if;
  if not exists (select 1 from pg_roles where rolname = 'classplay_maint') then create role classplay_maint login; end if;
  execute format('grant create on database %I to classplay_owner', current_database());
end $$;
