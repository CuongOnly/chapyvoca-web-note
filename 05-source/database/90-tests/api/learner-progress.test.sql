-- @file 05-source/database/90-tests/api/learner-progress.test.sql
-- @purpose Tiến độ trên tài khoản (add-progress-sync): học viên ghi lô; gửi lại không đổi gì; gộp hai máy giữ số lần đúng / ôn LỚN NHẤT và trạng thái của lần MỚI NHẤT; dòng sai bị bỏ không hỏng lô; học viên khác không thấy; không ghi trực tiếp bảng
-- @sql-object tests
-- @standards CC-13, TS-03 (dữ liệu giả), SEC-04
-- @change openspec/changes/add-progress-sync
reset role;
insert into auth."user" (id, name, email, role) values ('pg-a', 'Tiến Độ A', 'pg-a@example.test', 'learner'), ('pg-b', 'Tiến Độ B', 'pg-b@example.test', 'learner');
set role classplay_app;
begin;
select api.begin_learner_request('pg-a');
select pg_temp.check(api.learner_save_progress('[{"kind":"vocab","id":1,"status":"learning","reviews":2,"correct":2,"intervalDays":1,"lastAt":1000,"dueAt":2000,"flagged":false},{"kind":"sentence","id":7,"status":"needs_review","reviews":1,"correct":0,"intervalDays":0,"lastAt":900,"dueAt":900}]'::jsonb) = 2, 'a learner saves two progress rows');
select pg_temp.check(api.learner_save_progress('[{"kind":"vocab","id":1,"status":"learning","reviews":2,"correct":2,"intervalDays":1,"lastAt":1000,"dueAt":2000,"flagged":false}]'::jsonb) = 1 and (select reviews from report.my_progress where kind = 'vocab' and item_id = 1) = 2, 'resending changes nothing');
select api.learner_save_progress('[{"kind":"vocab","id":1,"status":"needs_review","reviews":1,"correct":0,"intervalDays":0,"lastAt":5000,"dueAt":5000,"flagged":true}]'::jsonb);
select pg_temp.check((select (status, reviews, correct, last_at, flagged) = ('needs_review', 2, 2, 5000::bigint, true) from report.my_progress where kind = 'vocab' and item_id = 1), 'merging keeps the highest counts and the newest state');
select api.learner_save_progress('[{"kind":"vocab","id":1,"status":"memorized","reviews":9,"correct":8,"intervalDays":30,"lastAt":10,"dueAt":20,"flagged":false}]'::jsonb);
select pg_temp.check((select (status, reviews, correct, last_at) = ('needs_review', 9, 8, 5000::bigint) from report.my_progress where kind = 'vocab' and item_id = 1), 'an older device raises the counts but never rolls the state back');
select pg_temp.check(api.learner_save_progress('[{"kind":"vocab","id":2,"status":"bogus","reviews":1,"correct":1,"intervalDays":0,"lastAt":1,"dueAt":1},{"kind":"grammar","id":3,"status":"learning","reviews":1,"correct":1,"intervalDays":1,"lastAt":1,"dueAt":1}]'::jsonb) = 1, 'a bad row is skipped without breaking the batch');
select pg_temp.expect_error($q$select api.learner_save_progress(jsonb_build_array(jsonb_build_object('kind','vocab')) || (select jsonb_agg(jsonb_build_object('kind','vocab','id',g)) from generate_series(1, 500) g))$q$, '22023', 'batches over 500 rows are refused');
commit;
begin;
select api.begin_learner_request('pg-b');
select pg_temp.check((select count(*) from report.my_progress) = 0, 'a learner never sees another learner progress');
select pg_temp.expect_error($q$insert into app.learner_progress (user_id, kind, item_id, status, reviews, correct, interval_days) values ('pg-b', 'vocab', 1, 'new', 0, 0, 0)$q$, '42501', 'the app role cannot write the table directly');
commit;
