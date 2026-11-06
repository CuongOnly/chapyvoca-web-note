-- @file 05-source/database/90-tests/invariants/purge-class.test.sql
-- @purpose Xoá cuối kỳ: maint.purge_class xoá sự kiện, tiết học, học sinh của lớp
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('pc');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('pc_school')::uuid, 'teacher-pc');
select api.sync_events(pg_temp.v('pc_sess')::uuid, 'dev-1', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"}]');
commit;
set role classplay_maint;
call maint.purge_class(pg_temp.v('pc_school')::uuid, pg_temp.v('pc_class')::uuid);
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('pc_school')::uuid, 'teacher-pc');
select pg_temp.check((select count(*) from report.session_timeline) = 0, 'purge_class removes events and sessions');
select pg_temp.check((select student_count from report.classes where class_id = pg_temp.v('pc_class')::uuid) = 0, 'purge_class removes students');
commit;
