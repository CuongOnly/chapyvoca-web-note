-- @file 05-source/database/90-tests/api/undo-event.test.sql
-- @purpose undo-event: hoàn tác thêm override, tổng 3 → 2, không sửa dòng cũ
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('ue');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('ue_school')::uuid, 'teacher-ue');
select api.award_points(pg_temp.v('ue_sess')::uuid, pg_temp.v('ue_team')::uuid, null, 'q1', 2, 'primary');
select api.sync_events(pg_temp.v('ue_sess')::uuid, 'dev-1', format('[{"seq":3,"type":"points.awarded","payload":{"teamId":"%s","points":1,"role":"rebound"},"at":"2026-11-03T08:02:00Z"}]', pg_temp.v('ue_team'))::jsonb);
select pg_temp.check((select points from report.team_totals where team_id = pg_temp.v('ue_team')::uuid) = 3, 'total before undo is 3');
select api.undo_event(pg_temp.v('ue_sess')::uuid, 'dev-1', 3, 'nhầm tổ');
select pg_temp.check((select points from report.team_totals where team_id = pg_temp.v('ue_team')::uuid) = 2, 'undo appends override, total 3 -> 2');
commit;
