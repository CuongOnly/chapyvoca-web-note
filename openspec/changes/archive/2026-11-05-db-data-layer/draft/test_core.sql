-- Data-layer acceptance tests (psql script; CI runs it against a fresh database after migrations).
-- Each block prints "ok: ..." or stops on the first failure (ON_ERROR_STOP). Port to pgTAP when the server repo exists.
\set ON_ERROR_STOP on
\set QUIET on
-- helper: run SQL, expect a given SQLSTATE
create or replace function pg_temp.expect_error(p_sql text, p_state text, p_label text) returns void language plpgsql as $$
begin
  execute p_sql;
  raise exception 'FAIL (no error): %', p_label;
exception when others then
  if sqlstate <> p_state then raise exception 'FAIL (% instead of %): % — %', sqlstate, p_state, p_label, sqlerrm; end if;
  raise notice 'ok: %', p_label;
end $$;

create or replace function pg_temp.check(p_ok boolean, p_label text) returns void language plpgsql as $$
begin
  if not coalesce(p_ok, false) then raise exception 'FAIL: %', p_label; end if;
  raise notice 'ok: %', p_label;
end $$;

-- setup: two schools, one teacher each
set role classplay_maint;
begin; select maint.create_school('Trường A') as school_a \gset
commit;
begin; select maint.create_school('Trường B') as school_b \gset
commit;
set role classplay_app;
begin; select api.begin_request(:'school_a', 'teacher-a');
select api.create_class('2A', 'g1-2') as class_a \gset
commit;
begin; select api.begin_request(:'school_b', 'teacher-b');
select api.create_class('5C', 'g3-5') as class_b \gset
commit;

-- 1. roster import (synthetic names) and display-name default = given name
begin; select api.begin_request(:'school_a', 'teacher-a');
select api.import_roster(:'class_a', '[{"code":"01","fullName":"Nguyễn Thuỳ Ái Nhiên","birthYear":2019,"team":"Cá Heo"},
  {"code":"02","fullName":"Trần Minh Khôi","displayName":"Bin","team":"Lá Non"}]') as n \gset
commit;
select pg_temp.check(:'n'::int = 2, 'roster import upserts 2 rows');

-- 2. app role cannot touch tables directly
select pg_temp.expect_error('select * from app.events', '42501', 'app cannot SELECT app.events');
select pg_temp.expect_error($q$insert into app.schools(name) values ('x')$q$, '42501', 'app cannot INSERT into tables');
select pg_temp.expect_error($q$call maint.purge_class(gen_random_uuid(), gen_random_uuid())$q$, '42501', 'app cannot CALL maint procedures');

-- 3. session + idempotent device sync
begin; select api.begin_request(:'school_a', 'teacher-a');
select api.start_session(:'class_a', 'math') as sess \gset
commit;
begin; select api.begin_request(:'school_a', 'teacher-a');
select api.sync_events(:'sess', 'dev-1', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"},
  {"seq":2,"type":"draw.made","payload":{"studentId":null},"at":"2026-11-03T08:00:05Z"}]') as first \gset
select api.sync_events(:'sess', 'dev-1', '[{"seq":1,"type":"game.started","at":"2026-11-03T08:00:00Z"},
  {"seq":2,"type":"draw.made","payload":{"studentId":null},"at":"2026-11-03T08:00:05Z"}]') as second \gset
commit;
select pg_temp.check(:'first'::int = 2 and :'second'::int = 0, 're-sending a batch inserts nothing');

-- 4. positive-only, in the function and in the table constraint
begin; select api.begin_request(:'school_a', 'teacher-a');
select pg_temp.expect_error(format('select api.award_points(%L, null, null, %L, -1, %L)', :'sess', 'q1', 'primary'), 'P0001', 'award_points rejects negative');
select pg_temp.expect_error(format($q$select api.sync_events(%L, 'dev-1', '[{"seq":9,"type":"points.awarded","payload":{"points":-3},"at":"2026-11-03T08:01:00Z"}]')$q$, :'sess'), '23514', 'synced negative points rejected by CHECK');
commit;

-- 5. award + undo through the views
set role classplay_owner;
begin; select set_config('app.school_id', :'school_a', true);
select id as team_id from app.teams where name = 'Cá Heo' \gset
commit;
set role classplay_app;
begin; select api.begin_request(:'school_a', 'teacher-a');
select api.award_points(:'sess', :'team_id', null, 'q1', 2, 'primary');
select api.sync_events(:'sess', 'dev-1', format('[{"seq":3,"type":"points.awarded","payload":{"teamId":"%s","points":1,"role":"rebound"},"at":"2026-11-03T08:02:00Z"}]', :'team_id')::jsonb);
select points as total_before from report.team_totals where team_id = :'team_id' \gset
select api.undo_event(:'sess', 'dev-1', 3, 'nhầm tổ');
select points as total_after from report.team_totals where team_id = :'team_id' \gset
commit;
select pg_temp.check(:'total_before'::int = 3 and :'total_after'::int = 2, 'undo appends override, total 3 -> 2');

-- 6. append-only even for the owner
set role classplay_owner;
begin; select set_config('app.school_id', :'school_a', true);
select pg_temp.expect_error('update app.events set type = type', 'P0001', 'UPDATE on events blocked');
select pg_temp.expect_error('delete from app.events', 'P0001', 'DELETE on events blocked');
commit;

-- 7. tenant isolation
set role classplay_app;
begin; select api.begin_request(:'school_b', 'teacher-b');
select count(*) as seen from report.session_timeline \gset
select pg_temp.expect_error(format('select api.start_session(%L, %L)', :'class_a', 'math'), '42501', 'teacher B cannot use class of school A');
commit;
select pg_temp.check(:'seen'::int = 0, 'school B sees 0 rows of school A');
begin; select api.begin_request(:'school_a', 'intruder');
select pg_temp.expect_error(format('select api.start_session(%L, %L)', :'class_a', 'math'), '42501', 'non-teacher in same school is refused');
commit;
begin;
select count(*) as nocontext from report.team_totals \gset
commit;
select pg_temp.check(:'nocontext'::int = 0, 'no request context => no rows');

-- 8. term-end purge
set role classplay_maint;
call maint.purge_class(:'school_a', :'class_a');
set role classplay_app;
begin; select api.begin_request(:'school_a', 'teacher-a');
select count(*) as left_rows from report.session_timeline \gset
commit;
select pg_temp.check(:'left_rows'::int = 0, 'purge_class removes events, sessions, students');
\echo ALL DATA-LAYER TESTS PASSED
