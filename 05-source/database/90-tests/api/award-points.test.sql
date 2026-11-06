-- @file 05-source/database/90-tests/api/award-points.test.sql
-- @purpose award-points: cộng điểm từ server hiện trong report.team_totals
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only)
-- @change openspec/changes/db-data-layer
select pg_temp.fixture('ap');
set role classplay_app;
begin;
select api.begin_request(pg_temp.v('ap_school')::uuid, 'teacher-ap');
select pg_temp.check(api.award_points(pg_temp.v('ap_sess')::uuid, pg_temp.v('ap_team')::uuid, null, 'q1', 10, 'primary') > 0, 'award returns an event id');
select pg_temp.check((select points from report.team_totals where team_id = pg_temp.v('ap_team')::uuid) = 10, 'team total is 10');
select pg_temp.expect_error(format('select api.award_points(%L, %L, null, %L, 2, %L)', pg_temp.v('ap_sess'), pg_temp.v('ap_team'), 'q1', 'boss'), '22023', 'unknown role is rejected');
commit;
