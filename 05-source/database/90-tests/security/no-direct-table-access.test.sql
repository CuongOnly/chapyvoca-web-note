-- @file 05-source/database/90-tests/security/no-direct-table-access.test.sql
-- @purpose Vai trò app không chạm được bảng, không gọi được maint.*
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
set role classplay_app;
select pg_temp.expect_error('select * from app.events', '42501', 'app cannot SELECT app.events');
select pg_temp.expect_error($q$insert into app.schools(name) values ('x')$q$, '42501', 'app cannot INSERT into tables');
select pg_temp.expect_error($q$call maint.purge_class(gen_random_uuid(), gen_random_uuid())$q$, '42501', 'app cannot CALL maint procedures');
select pg_temp.expect_error($q$select maint.create_school('x')$q$, '42501', 'app cannot create schools');
select pg_temp.expect_error($q$select app.assert_teacher(gen_random_uuid())$q$, '42501', 'app cannot call internal helpers');
