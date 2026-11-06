-- @file 05-source/database/90-tests/api/start-session.test.sql
-- @purpose start-session: giáo viên của lớp mở tiết; người khác cùng trường bị từ chối
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('ss');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('ss_school')::uuid, 'teacher-ss');
select pg_temp.check(api.start_session(pg_temp.v('ss_class')::uuid, 'english') is not null, 'teacher starts a session');
commit;
begin;
select api.begin_request(pg_temp.v('ss_school')::uuid, 'intruder');
select pg_temp.expect_error(format('select api.start_session(%L, %L)', pg_temp.v('ss_class'), 'math'), '42501', 'non-teacher in same school is refused');
commit;
begin;
select api.begin_request(pg_temp.v('ss_school')::uuid, 'teacher-ss');
select pg_temp.check(api.start_session(pg_temp.v('ss_class')::uuid, 'math', 'local-1') = api.start_session(pg_temp.v('ss_class')::uuid, 'math', 'local-1'), 'same client key returns the same session (no duplicate on retry)');
select pg_temp.check(api.create_class('4D', 'g3-5', 'lop-4d') = api.create_class('4D', 'g3-5', 'lop-4d'), 'same client key returns the same class');
commit;
