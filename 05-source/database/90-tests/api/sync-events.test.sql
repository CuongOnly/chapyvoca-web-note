-- @file 05-source/database/90-tests/api/sync-events.test.sql
-- @purpose sync-events: ghi lô sự kiện của thiết bị; lô > 500 và id 'server' bị từ chối
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('se');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('se_school')::uuid, 'teacher-se');
select pg_temp.check(api.sync_events(pg_temp.v('se_sess')::uuid, 'dev-1', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"},
  {"seq":2,"type":"draw.made","payload":{"studentId":"s-1"},"at":"2026-11-03T08:00:05Z"}]') = 2, 'a batch of 2 events is stored');
select pg_temp.check((select count(*) from report.session_timeline where session_id = pg_temp.v('se_sess')::uuid) = 2, 'events appear in the timeline');
select pg_temp.expect_error(format('select api.sync_events(%L, %L, %L)', pg_temp.v('se_sess'), 'dev-1',
  (select jsonb_agg(jsonb_build_object('seq', g, 'type', 'draw.made', 'at', '2026-11-03T08:00:00Z')) from generate_series(1, 501) as g)),
  '22023', 'batch of 501 events is rejected');
select pg_temp.expect_error(format($q$select api.sync_events(%L, 'server', '[]')$q$, pg_temp.v('se_sess')), '22023', 'device id "server" is reserved');
commit;
