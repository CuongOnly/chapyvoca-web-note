-- @file 05-source/database/90-tests/api/create-class.test.sql
-- @purpose create-class: giáo viên (vai trò app) tạo lớp và thấy nó trong report.classes; thiếu ngữ cảnh bị từ chối
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('cc');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('cc_school')::uuid, 'teacher-cc');
select pg_temp.check(api.create_class('3B', 'g3-5') is not null, 'app role creates a class');
select pg_temp.check((select count(*) from report.classes) = 2, 'teacher sees own classes in report.classes');
select pg_temp.check((select student_count from report.classes where name = 'Lớp cc') = 2, 'report.classes counts students');
commit;
begin;
select pg_temp.expect_error($q$select api.create_class('X', 'g1-2')$q$, '42501', 'create_class without request context is refused');
commit;
