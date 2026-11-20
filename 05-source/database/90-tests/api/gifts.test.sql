-- @file 05-source/database/90-tests/api/gifts.test.sql
-- @purpose Tặng Chapy bó cỏ + đánh giá 5 sao: khách và học viên đều tạo được lượt tặng (mã CG…), webhook nhận BẤT KỲ số tiền nào cho mã CG (ghi đúng số tiền), gửi lại không ghi đôi, mã lạ không khớp, trạng thái đọc theo mã, chỉ quản trị thấy danh sách quà, app không ghi bảng trực tiếp
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04, ADR-0019
-- @change openspec/changes/add-launch-access
reset role;
insert into auth."user" (id, name, email, role) values ('lrn-gf', 'Học Viên Cỏ', 'gf@example.test', 'learner');
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-gf', 'Quản Trị', 'admgf@example.test', 'platform_admin', true);
set role classplay_app;
begin;
select api.begin_public_request();
select set_config('t.g1', api.create_gift(), false);
select pg_temp.check(current_setting('t.g1') ~ '^CG[0-9A-HJKMNP-TV-Z]{8}$', 'a guest gets a CG code');
select pg_temp.check(api.gift_status(current_setting('t.g1')) ->> 'status' = 'pending', 'a new gift waits for the transfer');
select pg_temp.expect_error($q$insert into app.gifts (code) values ('CG00000000')$q$, '42501', 'app role cannot write the table directly');
commit;
begin;
select api.begin_learner_request('lrn-gf');
select set_config('t.g2', api.create_gift(), false);
commit;
set role classplay_billing;
begin;
select api.begin_service_request('billing');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9501, 'transferType', 'in', 'transferAmount', 23456, 'content', 'tang co ' || lower(current_setting('t.g1')))) = 'gift', 'any amount is accepted for a gift');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9501, 'transferType', 'in', 'transferAmount', 23456, 'code', current_setting('t.g1'))) = 'duplicate', 'a resent webhook is recorded once');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9502, 'transferType', 'in', 'transferAmount', 5000, 'code', current_setting('t.g1'))) = 'already_paid', 'a second transfer for the same gift needs review');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9503, 'transferType', 'in', 'transferAmount', 5000, 'code', 'CG00000000')) = 'unmatched', 'an unknown gift code is not matched');
commit;
set role classplay_app;
begin;
select api.begin_public_request();
select pg_temp.check((api.gift_status(current_setting('t.g1')) ->> 'amountVnd')::bigint = 23456, 'the gift shows the amount received');
select pg_temp.check(not exists (select 1 from report.gifts), 'the public cannot list gifts');
commit;
begin;
select api.begin_admin_request('adm-gf');
select pg_temp.check((select amount_vnd from report.gifts where code = current_setting('t.g1')) = 23456, 'the admin sees received gifts');
select pg_temp.check(not exists (select 1 from report.gifts where code = current_setting('t.g2')), 'pending gifts are not listed');
commit;
-- Đánh giá 5 sao
begin;
select api.begin_public_request();
select api.submit_rating(5, '  Chapy dễ thương quá  ', 'section:vocab');
select pg_temp.expect_error($q$select api.submit_rating(6, '', '')$q$, '23514', 'stars stay between 1 and 5');
select pg_temp.expect_error($q$select api.submit_rating(4, '', 'Bad Context!')$q$, '23514', 'context is a safe tag');
select pg_temp.check(not exists (select 1 from report.app_ratings), 'the public cannot read ratings');
commit;
begin;
select api.begin_learner_request('lrn-gf');
select api.submit_rating(4, '', 'gift');
commit;
begin;
select api.begin_admin_request('adm-gf');
select pg_temp.check((select string_agg(stars::text || ':' || comment || ':' || coalesce(learner_name, '-'), ',' order by id) from report.app_ratings) = '5:Chapy dễ thương quá:-,4::Học Viên Cỏ', 'the admin reads ratings with the learner name');
commit;
