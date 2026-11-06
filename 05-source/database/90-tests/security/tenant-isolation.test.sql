-- @file 05-source/database/90-tests/security/tenant-isolation.test.sql
-- @purpose Cách ly trường: trường B không thấy và không dùng được dữ liệu trường A; không ngữ cảnh = không dòng nào
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('ta');
select pg_temp.fixture('tb');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('ta_school')::uuid, 'teacher-ta');
select api.sync_events(pg_temp.v('ta_sess')::uuid, 'dev-1', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"}]');
commit;
begin;
select api.begin_request(pg_temp.v('tb_school')::uuid, 'teacher-tb');
select pg_temp.check((select count(*) from report.session_timeline where session_id = pg_temp.v('ta_sess')::uuid) = 0, 'school B sees 0 rows of school A');
select pg_temp.check((select count(*) from report.classes where class_id = pg_temp.v('ta_class')::uuid) = 0, 'school B does not list class A');
select pg_temp.expect_error(format('select api.start_session(%L, %L)', pg_temp.v('ta_class'), 'math'), '42501', 'teacher B cannot use class of school A');
commit;
begin;
select pg_temp.check((select count(*) from report.team_totals) = 0, 'no request context => no rows');
commit;
