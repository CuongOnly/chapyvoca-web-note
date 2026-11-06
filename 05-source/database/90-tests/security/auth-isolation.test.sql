-- @file 05-source/database/90-tests/security/auth-isolation.test.sql
-- @purpose Cách ly tài khoản: app/maint không đọc được auth.*; classplay_auth không đọc được app.*; mật khẩu chỉ nhận chuỗi Argon2id
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-22
-- @change openspec/changes/server-auth
set role classplay_app;
select pg_temp.expect_error('select * from auth."user"', '42501', 'app cannot read auth.user');
select pg_temp.expect_error('select * from auth.session', '42501', 'app cannot read auth.session');
set role classplay_maint;
select pg_temp.expect_error('select * from auth.account', '42501', 'maint cannot read auth.account');
set role classplay_auth;
select pg_temp.expect_error('select * from app.events', '42501', 'auth role cannot read app.events');
select pg_temp.check((select count(*) from auth."user") >= 0, 'auth role reads auth.user');
insert into auth."user" (id, name, email) values ('u-test', 'Cô Thử', 'thu@example.test');
select pg_temp.expect_error($q$insert into auth.account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
  values ('a1', 'u-test', 'credential', 'u-test', 'plain-text', now(), now())$q$, '23514', 'plain-text password is rejected');
delete from auth."user" where id = 'u-test';
