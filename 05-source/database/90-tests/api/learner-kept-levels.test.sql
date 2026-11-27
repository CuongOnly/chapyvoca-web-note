-- @file 05-source/database/90-tests/api/learner-kept-levels.test.sql
-- @purpose Giữ cấp đã học xong (add-kept-levels): không có gói → không giữ; có gói nhưng chưa đủ 100% → không giữ; có gói + đủ → giữ, gọi lại vẫn true; gói hết hạn → cấp đã giữ còn nguyên; khoảng gói bị thu hồi → cấp giữ mất; tham số lạ (thiếu / âm count, min > max) bị từ chối; học viên khác không thấy; không ghi trực tiếp bảng
-- @sql-object tests
-- @standards CC-13, TS-03 (dữ liệu giả), SEC-04
-- @change openspec/changes/add-kept-levels
reset role;
insert into auth."user" (id, name, email, role) values ('kl-a', 'Giữ Cấp A', 'kl-a@example.test', 'learner'), ('kl-b', 'Giữ Cấp B', 'kl-b@example.test', 'learner');
set role classplay_app;
begin;
select api.begin_learner_request('kl-a');
select api.learner_save_progress('[{"kind":"vocab","id":10,"status":"learning","reviews":1,"correct":1,"intervalDays":1,"lastAt":1,"dueAt":1},{"kind":"vocab","id":11,"status":"learning","reviews":1,"correct":1,"intervalDays":1,"lastAt":1,"dueAt":1},{"kind":"grammar","id":5,"status":"learning","reviews":1,"correct":1,"intervalDays":1,"lastAt":1,"dueAt":1}]'::jsonb);
select pg_temp.check(api.learner_keep_level('3', '[{"kind":"vocab","min":10,"max":11,"count":2},{"kind":"grammar","min":5,"max":5,"count":1}]'::jsonb) = false, 'no active plan: a finished level is not kept');
commit;
reset role;
insert into app.access_periods (user_id, source, starts_at, ends_at, anchor_date, anchor_months, created_by, reason)
values ('kl-a', 'grant', now() - interval '1 day', now() + interval '30 days', current_date, 1, 'kl-admin', 'test grant');
set role classplay_app;
begin;
select api.begin_learner_request('kl-a');
select pg_temp.check(api.learner_keep_level('3', '[{"kind":"vocab","min":10,"max":12,"count":3},{"kind":"grammar","min":5,"max":5,"count":1}]'::jsonb) = false, 'active plan but level not 100%: not kept');
select pg_temp.check(api.learner_keep_level('3', '[{"kind":"vocab","min":10,"max":11,"count":2},{"kind":"grammar","min":5,"max":5,"count":1}]'::jsonb) = true, 'active plan and 100%: level kept');
select pg_temp.check(api.learner_keep_level('3', '[{"kind":"vocab","min":10,"max":11,"count":2}]'::jsonb) = true and (select kept_levels from report.my_entitlement) = array['3'], 'calling again stays true and writes nothing new');
select pg_temp.expect_error($q$select api.learner_keep_level('2', '[{"kind":"vocab","min":1,"max":1,"count":1}]'::jsonb)$q$, '22023', 'free levels are refused');
select pg_temp.expect_error($q$select api.learner_keep_level('4', '[]'::jsonb)$q$, '22023', 'empty ranges are refused');
select pg_temp.expect_error($q$select api.learner_keep_level('4', '[{"kind":"reading","min":1,"max":1,"count":1}]'::jsonb)$q$, '22023', 'unknown kinds are refused');
select pg_temp.expect_error($q$select api.learner_keep_level('4', '[{"kind":"vocab","min":1,"max":1}]'::jsonb)$q$, '22023', 'a range without count is refused (no NULL bypass)');
select pg_temp.expect_error($q$select api.learner_keep_level('4', '[{"kind":"vocab","min":10,"max":11,"count":2},{"kind":"grammar","min":5,"max":5,"count":-2}]'::jsonb)$q$, '22023', 'a negative count is refused');
select pg_temp.expect_error($q$select api.learner_keep_level('4', '[{"kind":"vocab","min":11,"max":10,"count":1}]'::jsonb)$q$, '22023', 'min above max is refused');
commit;
reset role;
update app.access_periods set starts_at = now() - interval '40 days', ends_at = now() - interval '1 day' where user_id = 'kl-a';
set role classplay_app;
begin;
select api.begin_learner_request('kl-a');
select pg_temp.check((select (kept_levels, active, unlocked) = (array['3'], false, false) from report.my_entitlement), 'after the plan expires the kept level stays');
commit;
reset role;
update app.access_periods set revoked_at = now(), revoke_reason = 'refund test' where user_id = 'kl-a';
set role classplay_app;
begin;
select api.begin_learner_request('kl-a');
select pg_temp.check((select kept_levels from report.my_entitlement) = array[]::text[], 'a revoked (refunded) period takes the kept level away');
commit;
begin;
select api.begin_learner_request('kl-b');
select pg_temp.check((select kept_levels from report.my_entitlement) = array[]::text[], 'a learner never sees another learner kept levels');
select pg_temp.expect_error($q$insert into app.learner_kept_levels (user_id, hsk_level) values ('kl-b', '3')$q$, '42501', 'the app role cannot write the table directly');
commit;
