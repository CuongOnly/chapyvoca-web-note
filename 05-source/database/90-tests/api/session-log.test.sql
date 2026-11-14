-- @file 05-source/database/90-tests/api/session-log.test.sql
-- @purpose Nhật ký phiên: chỉ ghi khi phiên có thật (không ghi bừa), ghi lại không trùng, học viên chỉ cập nhật phiên của mình, kết thúc chỉ khi phiên đã bị xoá, quản trị thấy lịch sử + thời lượng + trực tuyến + người đăng ký (email che), người khác không thấy gì
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-01, SEC-04
-- @change openspec/changes/add-admin-activity
reset role;
insert into auth."user" (id, name, email, role) values ('sl-a', 'SL Một', 'sl-a@example.test', 'learner'), ('sl-b', 'SL Hai', 'sl-b@example.test', 'learner');
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('sl-adm', 'Quản Trị', 'sl-adm@example.test', 'platform_admin', true);
insert into auth.session (id, "expiresAt", token, "createdAt", "updatedAt", "userId") values
  ('ses-a', now() + interval '1 day', 'tok-a', now(), now(), 'sl-a'), ('ses-b', now() + interval '1 day', 'tok-b', now(), now(), 'sl-b');
set role classplay_app;
begin;
select api.begin_public_request();
select api.session_log_start('ses-a', 'sl-a', 'google');
select api.session_log_start('ses-a', 'sl-a', 'google');
select api.session_log_start('ses-b', 'sl-b', 'google');
select api.session_log_start('ses-fake', 'sl-a', 'google');
select api.session_log_start('ses-b', 'sl-a', 'google');
select pg_temp.check((select count(*) from report.admin_sessions) = 0, 'non-admins see no session history');
select pg_temp.expect_error($q$insert into app.session_log (session_id, user_id, role, method) values ('x', 'sl-a', 'learner', 'google')$q$, '42501', 'app role cannot write the log directly');
select pg_temp.check(not has_table_privilege('classplay_app', 'app.session_log', 'select') and not has_table_privilege('classplay_auth', 'app.session_log', 'insert'), 'app and auth roles have no table grants on the log');
commit;
begin;
select api.begin_learner_request('sl-b');
select api.session_log_seen('ses-a');
commit;
begin;
select api.begin_public_request();
select api.session_log_end('ses-a', 'signout');
commit;
reset role;
delete from auth.session where id = 'ses-b';
set role classplay_app;
begin;
select api.begin_public_request();
select api.session_log_end('ses-b', 'signout');
commit;
begin;
select api.begin_admin_request('sl-adm');
select pg_temp.check((select count(*) from report.admin_sessions) = 2, 'only real sessions are logged, once each');
select pg_temp.check((select state from report.admin_sessions where name = 'SL Một') = 'online', 'a live session counts as online');
select pg_temp.check((select state from report.admin_sessions where name = 'SL Hai') = 'signout', 'a deleted session is a sign-out');
select pg_temp.check((select seconds >= 0 from report.admin_sessions where name = 'SL Hai'), 'duration is computed');
select pg_temp.check((select online from report.admin_activity_stats) = 1, 'one learner online');
select pg_temp.check((select learners from report.admin_activity_stats) >= 2, 'learners are counted');
select pg_temp.check((select masked_email from report.admin_users where name = 'SL Một') = 's***@example.test', 'emails are masked');
select pg_temp.check((select sessions from report.admin_users where name = 'SL Hai') = 1, 'sessions per user');
commit;
