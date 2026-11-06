-- @file 05-source/database/90-tests/security/admin-only.test.sql
-- @purpose Quản trị: giáo viên/không ngữ cảnh không ghi được cài đặt; platform_admin (đã bật TOTP) ghi được, có nhật ký; ai cũng đọc được cài đặt; nhật ký chỉ admin thấy
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/add-admin-console
reset role;
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-1', 'Quản Trị', 'adm@example.test', 'platform_admin', true),
  ('adm-nomfa', 'Chưa TOTP', 'adm2@example.test', 'platform_admin', false), ('tea-1', 'Cô Giáo', 'tea@example.test', 'teacher', true);
set role classplay_app;
begin;
select api.begin_admin_request('tea-1');
select pg_temp.expect_error($q$select api.set_site_setting('look.defaultLocale', '"en"')$q$, '42501', 'teacher cannot write settings');
commit;
begin;
select api.begin_admin_request('adm-nomfa');
select pg_temp.expect_error($q$select api.set_site_setting('look.defaultLocale', '"en"')$q$, '42501', 'admin without TOTP cannot write settings');
commit;
begin;
select api.begin_admin_request('adm-1');
select api.set_site_setting('look.defaultLocale', '"en"');
select pg_temp.check((select count(*) from report.admin_audit where target = 'look.defaultLocale') = 1, 'admin write is audited');
select pg_temp.check(api.admin_create_school('Trường Mới') is not null, 'admin creates a school');
select pg_temp.check((select count(*) from report.admin_schools) >= 1, 'admin lists schools');
commit;
begin;
select api.begin_public_request();
select pg_temp.check((select value from report.site_settings where key = 'look.defaultLocale') = '"en"'::jsonb, 'anyone reads settings');
select pg_temp.check((select settings_version from report.site_version) > 0, 'settings version moves');
select pg_temp.check((select count(*) from report.admin_audit) = 0, 'audit hidden from non-admins');
select pg_temp.expect_error($q$select api.reset_site_setting('look.defaultLocale')$q$, '42501', 'public cannot reset settings');
commit;
