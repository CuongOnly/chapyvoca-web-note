-- @file 05-source/database/90-tests/api/learner-profile.test.sql
-- @purpose Hồ sơ học viên: học viên tạo + sửa hồ sơ của mình, chỉ đọc được dòng của mình, giáo viên/công khai không ghi được, giá trị sai (tên có link, cấp lạ) bị CHECK chặn, vai trò app không ghi bảng trực tiếp
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04
-- @change openspec/changes/add-google-sign-in
reset role;
insert into auth."user" (id, name, email, role) values ('lrn-a', 'Học Viên A', 'lrn-a@example.test', 'learner'), ('lrn-b', 'Học Viên B', 'lrn-b@example.test', 'learner');
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('tea-lp', 'Giáo Viên', 'tea-lp@example.test', 'teacher', true);
select pg_temp.check((select role from auth."user" where id = 'lrn-a') = 'learner', 'learner role is allowed');
set role classplay_app;
begin;
select api.begin_learner_request('lrn-a');
select api.learner_save_profile('Bạn Na', '3', 'worker', 'talk', 20, false);
select api.learner_save_profile('Bạn Na Na', '4', 'worker', 'exam', 30, true);
select pg_temp.expect_error($q$select api.learner_save_profile('xem www.spam.vn', '3', 'worker', 'talk', 20, false)$q$, '23514', 'links in the display name are refused');
commit;
begin;
select api.begin_learner_request('lrn-a');
select pg_temp.expect_error($q$select api.learner_save_profile('Bạn Na', '10', 'worker', 'talk', 20, false)$q$, '23514', 'unknown level is refused');
commit;
begin;
select api.begin_learner_request('lrn-a');
select pg_temp.check((select display_name || '|' || hsk_level || '|' || hide_name from report.learner_profile) = 'Bạn Na Na|4|true', 'learner reads the latest own profile');
commit;
begin;
select api.begin_learner_request('lrn-b');
select pg_temp.check((select count(*) from report.learner_profile) = 0, 'another learner sees nothing');
commit;
begin;
select api.begin_learner_request('tea-lp');
select pg_temp.expect_error($q$select api.learner_save_profile('Cô Giáo', '3', 'teacher', 'talk', 20, false)$q$, '42501', 'teachers cannot write learner profiles');
commit;
begin;
select api.begin_public_request();
select pg_temp.expect_error($q$select api.learner_save_profile('Ai Đó', '3', 'other', 'talk', 20, false)$q$, '42501', 'public request cannot write');
select pg_temp.expect_error($q$insert into app.learner_profiles (user_id, display_name, hsk_level, persona, goal, daily_minutes) values ('lrn-b', 'X Y', '1', 'other', 'talk', 10)$q$, '42501', 'app role cannot write the table directly');
commit;
