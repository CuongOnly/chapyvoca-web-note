-- @file 05-source/database/90-tests/security/append-only.test.sql
-- @purpose Chỉ-thêm: UPDATE/DELETE/TRUNCATE trên app.events bị chặn kể cả với owner
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('ao');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('ao_school')::uuid, 'teacher-ao');
select api.sync_events(pg_temp.v('ao_sess')::uuid, 'dev-1', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"}]');
commit;
set role classplay_owner;
begin;
select set_config('app.school_id', pg_temp.v('ao_school'), true);
select pg_temp.expect_error('update app.events set type = type', 'P0001', 'UPDATE on events blocked');
select pg_temp.expect_error('delete from app.events', 'P0001', 'DELETE on events blocked');
select pg_temp.expect_error('truncate app.events', 'P0001', 'TRUNCATE on events blocked');
commit;
