-- @file 05-source/database/90-tests/invariants/positive-only.test.sql
-- @purpose Chỉ cộng điểm: hàm từ chối số âm (P0001) và CHECK của bảng từ chối điểm âm đồng bộ lên (23514)
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('po');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('po_school')::uuid, 'teacher-po');
select pg_temp.expect_error(format('select api.award_points(%L, null, null, %L, -1, %L)', pg_temp.v('po_sess'), 'q1', 'primary'), 'P0001', 'award_points rejects negative');
select pg_temp.expect_error(format($q$select api.sync_events(%L, 'dev-1', '[{"seq":9,"type":"points.awarded","payload":{"points":-3},"at":"2026-11-03T08:01:00Z"}]')$q$, pg_temp.v('po_sess')), '23514', 'synced negative points rejected by CHECK');
commit;
