-- @file 05-source/database/90-tests/invariants/idempotent-sync.test.sql
-- @purpose Đồng bộ idempotent: gửi lại cùng lô không thêm gì; cùng (thiết bị, seq) ở trường khác không đụng nhau
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('is');
select pg_temp.fixture('is2');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('is_school')::uuid, 'teacher-is');
select pg_temp.check(api.sync_events(pg_temp.v('is_sess')::uuid, 'dev-x', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"}]') = 1, 'first send inserts 1');
select pg_temp.check(api.sync_events(pg_temp.v('is_sess')::uuid, 'dev-x', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"}]') = 0, 're-sending a batch inserts nothing');
commit;
begin;
select api.begin_request(pg_temp.v('is2_school')::uuid, 'teacher-is2');
select pg_temp.check(api.sync_events(pg_temp.v('is2_sess')::uuid, 'dev-x', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"}]') = 1, 'same device+seq in another school is not dropped');
commit;
