-- @file 05-source/database/90-tests/api/learner-league.test.sql
-- @purpose Thi đua học viên: gửi XP hai lần không cộng hai lần, trần 3000 XP/ngày, ngày quá xa bị bỏ, hoàn thành phần thưởng 20 XP một lần, bảng thi đua có tên (ẩn tên → null), không thấy hồ sơ người khác qua report.learner_profile, giáo viên/công khai không ghi được, app không ghi bảng trực tiếp
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04, rule 6
-- @change openspec/changes/add-learner-league
reset role;
insert into auth."user" (id, name, email, role) values ('lg-a', 'Thi Đua A', 'lg-a@example.test', 'learner'), ('lg-b', 'Thi Đua B', 'lg-b@example.test', 'learner');
set role classplay_app;
begin;
select api.begin_learner_request('lg-a');
select api.learner_save_profile('Bạn An', '2', 'student', 'exam', 15, false);
select pg_temp.check(api.learner_add_xp(jsonb_build_array(jsonb_build_object('id', 'a1', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'game', 'xp', 50), jsonb_build_object('id', 'a2', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'review', 'xp', 30))) = 80, 'learner adds 80 XP');
select pg_temp.check(api.learner_add_xp(jsonb_build_array(jsonb_build_object('id', 'a1', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'game', 'xp', 50))) = 0, 'resending the same event adds nothing');
select pg_temp.check(api.learner_add_xp(jsonb_build_array(jsonb_build_object('id', 'old', 'day', ((now() at time zone 'Asia/Ho_Chi_Minh')::date - 20)::text, 'kind', 'game', 'xp', 50))) = 0, 'days too far back are ignored');
select pg_temp.check(api.learner_add_xp(jsonb_build_array(jsonb_build_object('id', 'b1', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'game', 'xp', 1000), jsonb_build_object('id', 'b2', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'game', 'xp', 1000), jsonb_build_object('id', 'b3', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'game', 'xp', 1000))) = 2920, 'daily cap 3000 XP');
select pg_temp.check(api.learner_add_xp(jsonb_build_array(jsonb_build_object('id', 'bad id!', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'game', 'xp', 5), jsonb_build_object('id', 's1', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'section', 'xp', 5))) = 0, 'bad ids and the section kind are skipped');
select pg_temp.check(api.learner_complete_section('2', 'an-uong'), 'first completion counts');
select pg_temp.check(not api.learner_complete_section('2', 'an-uong'), 'second completion does not');
commit;
begin;
select api.begin_learner_request('lg-b');
select api.learner_save_profile('Bạn Bình', '3', 'worker', 'talk', 20, true);
select api.learner_add_xp(jsonb_build_array(jsonb_build_object('id', 'x1', 'day', (now() at time zone 'Asia/Ho_Chi_Minh')::date::text, 'kind', 'speaking', 'xp', 40)));
select pg_temp.check((select count(*) from report.learner_profile) = 1, 'own profile only through report.learner_profile');
select pg_temp.check((select xp from report.league_week where is_me) = 40, 'league marks me with my week XP');
select pg_temp.check((select name from report.league_week where is_me) is null, 'hidden name is null on the league');
select pg_temp.check((select xp from report.league_all where name = 'Bạn An') = 3020, 'league totals include the section bonus');
select pg_temp.check((select sections from report.league_all where name = 'Bạn An') = 1, 'league counts finished sections');
commit;
begin;
select api.begin_public_request();
select pg_temp.check((select count(*) from report.league_week where name = 'Bạn An') = 1, 'guests can read the league');
select pg_temp.expect_error($q$select goal from app.learner_profiles$q$, '42501', 'private profile fields are not readable');
select pg_temp.expect_error($q$insert into app.league_entries (user_id, hsk_level, persona, week_start) values ('lg-a', '1', 'other', current_date)$q$, '42501', 'app role cannot write the league directly');
select pg_temp.expect_error($q$select api.learner_add_xp('[]'::jsonb)$q$, '42501', 'guests cannot add XP');
select pg_temp.expect_error($q$insert into app.learner_xp (user_id, client_id, kind, xp, day) values ('lg-a', 'z', 'game', 1, (now() at time zone 'Asia/Ho_Chi_Minh')::date)$q$, '42501', 'app role cannot write XP directly');
commit;
