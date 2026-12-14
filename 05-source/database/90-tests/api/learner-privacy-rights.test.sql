-- @file 05-source/database/90-tests/api/learner-privacy-rights.test.sql
-- @purpose Kiểm thử quyền riêng tư học viên (V0014): ghi nhận đồng ý hợp lệ, từ chối mục đích sai, và xoá sạch toàn bộ dữ liệu học viên hiện tại mà không chạm dữ liệu học viên khác
-- @sql-object api.learner_record_consent, api.learner_delete_account
-- @standards SQL-05, SEC-04
-- @change openspec/changes/add-learner-privacy-rights
insert into auth."user" (id, name, email, role) values
  ('lrn-del-a', 'Hoc Vien A', 'del-a@example.test', 'learner'),
  ('lrn-del-b', 'Hoc Vien B', 'del-b@example.test', 'learner')
on conflict (id) do nothing;

set role classplay_app;
begin;
select api.begin_learner_request('lrn-del-a');
select api.learner_save_profile('Hoc Vien A', '1', 'worker', 'work', 15, false);
select api.learner_record_consent('account', '2026-12');
select api.learner_record_consent('support', '2026-12');
select pg_temp.expect_error($q$select api.learner_record_consent('ads', '2026-12')$q$, '22023', 'unknown consent purpose is refused');
commit;

begin;
select api.begin_learner_request('lrn-del-b');
select api.learner_save_profile('Hoc Vien B', '2', 'student', 'exam', 20, false);
select api.learner_record_consent('account', '2026-12');
commit;

begin;
select api.begin_learner_request('lrn-del-a');
select api.learner_delete_account();
select pg_temp.expect_error($q$insert into app.user_consents (user_id, purpose, policy_version) values ('lrn-del-a', 'account', '2026-12')$q$, '42501', 'app role cannot write user_consents directly');
commit;

reset role;
select pg_temp.check((select count(*) from app.learner_profiles where user_id = 'lrn-del-a') = 0, 'learner delete removes own profile');
select pg_temp.check((select count(*) from app.user_consents where user_id = 'lrn-del-a') = 0, 'learner delete removes own consents');
select pg_temp.check((select count(*) from app.learner_profiles where user_id = 'lrn-del-b') = 1, 'learner delete keeps other learner profile intact');
select pg_temp.check((select count(*) from app.user_consents where user_id = 'lrn-del-b') = 1, 'learner delete keeps other learner consents intact');
