-- @file 05-source/database/90-tests/api/billing.test.sql
-- @purpose Thanh toán (ADR-0019): ngày hết hạn đúng lịch giờ VN (cuối tháng, năm nhuận, nửa đêm VN, nối tiếp không trôi, cấp theo ngày); đơn chụp giá + mã duy nhất + dùng lại; webhook: khớp / gửi lại không mở hai lần / thiếu / thừa / không mã / mã trong nội dung / tiền ra / đã trả rồi / số lẻ bị từ chối; quyền: chỉ dịch vụ ghi giao dịch, học viên chỉ thấy của mình, sổ chỉ quản trị; cấp + thu hồi có nhật ký
-- @sql-object tests
-- @standards CC-13, TS-03 (synthetic data only), SEC-04, ADR-0019
-- @change openspec/changes/add-paywall
reset role;
-- 1) Tính ngày (hàm thuần, ngày cố định)
select pg_temp.check((select (ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1 from app.billing_period('2027-01-31 10:00+07', 1, null, null, null, 0)) = date '2027-02-28', '31 Jan + 1 month: last day 28 Feb');
select pg_temp.check((select (ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1 from app.billing_period('2028-01-31 10:00+07', 1, null, null, null, 0)) = date '2028-02-29', 'leap year: last day 29 Feb');
select pg_temp.check((select ends_at from app.billing_period('2026-11-15 09:00+07', 1, null, null, null, 0)) = timestamptz '2026-12-16 00:00+07', 'access ends at VN midnight after the last day');
select pg_temp.check((select anchor_date from app.billing_period('2026-11-15 00:30+07', 1, null, null, null, 0)) = date '2026-11-15', 'purchase day is the VN date, not the UTC date');
select pg_temp.check((select (ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1 from app.billing_period('2026-11-15 09:00+07', 36, null, null, null, 0)) = date '2029-11-15', '3 years ends on the same calendar day');
select pg_temp.check((select (starts_at, (ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1, anchor_months) = (timestamptz '2027-03-01 00:00+07', date '2027-03-31', 2)
  from app.billing_period('2027-02-20 08:00+07', 1, null, '2027-03-01 00:00+07', '2027-01-31', 1)), 'renewal continues from the old end without day drift (31 Jan, 28 Feb, 31 Mar)');
select pg_temp.check((select starts_at = timestamptz '2027-05-10 08:00+07' and anchor_date = date '2027-05-10'
  from app.billing_period('2027-05-10 08:00+07', 1, null, '2027-03-01 00:00+07', '2027-01-31', 1)), 'after expiry a new period starts now');
select pg_temp.check((select (ends_at at time zone 'Asia/Ho_Chi_Minh')::date - 1 from app.billing_period('2026-11-15 09:00+07', null, 7, '2026-12-16 00:00+07', '2026-11-15', 1)) = date '2026-12-22', 'a 7-day grant extends the last day by 7 days');
select pg_temp.expect_error($q$select app.billing_period(now(), 1, 1, null, null, 0)$q$, '22023', 'months and days together are refused');
select pg_temp.check(app.new_order_code() ~ '^CV[0-9A-HJKMNP-TV-Z]{8}$', 'order codes use CV + 8 Crockford characters');
insert into auth."user" (id, name, email, role) values ('lrn-b1', 'Học Viên Một', 'hv1@example.test', 'learner'), ('lrn-b2', 'Học Viên Hai', 'hv2@example.test', 'learner'), ('lrn-b3', 'Học Viên Ba', 'hv3@example.test', 'learner');
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-b', 'Quản Trị', 'admb@example.test', 'platform_admin', true);
set role classplay_app;
-- 2) Đơn hàng
begin;
select api.begin_learner_request('lrn-b1');
select set_config('t.c1', (api.create_billing_order('m1')->>'code'), false);
select pg_temp.check((select amount_vnd from report.my_billing_orders where code = current_setting('t.c1')) = 62300, 'a first purchase of 1 month costs 62,300 (30% off 89,000; no first-purchase price)');
select pg_temp.check((api.create_billing_order('m1')->>'code') = current_setting('t.c1'), 'asking again for the same plan reuses the open order');
select set_config('t.c6', (api.create_billing_order('m6')->>'code'), false);
select pg_temp.expect_error($q$select api.create_billing_order('zz')$q$, '22023', 'unknown plan is refused');
select pg_temp.expect_error($q$select api.record_bank_transaction('sepay', '{"id":1,"transferType":"in","transferAmount":1}'::jsonb)$q$, '42501', 'a learner cannot record bank transactions');
commit;
begin;
select api.begin_learner_request('lrn-b2');
select set_config('t.c3', (api.create_billing_order('m3')->>'code'), false);
select pg_temp.check(not exists (select 1 from report.my_billing_orders where code = current_setting('t.c1')), 'a learner never sees another learner''s orders');
commit;
-- 3) Webhook (dịch vụ thanh toán, vai trò riêng classplay_billing)
set role classplay_billing;
begin;
select api.begin_service_request('billing');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9001, 'transferType', 'in', 'transferAmount', 62300, 'code', current_setting('t.c1'), 'content', current_setting('t.c1') || ' chuyen tien')) = 'matched', 'exact payment unlocks the plan');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9001, 'transferType', 'in', 'transferAmount', 62300, 'code', current_setting('t.c1'))) = 'duplicate', 'a resent webhook is recorded once');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9002, 'transferType', 'in', 'transferAmount', 62300, 'code', current_setting('t.c1'))) = 'already_paid', 'a second payment for a paid order needs review');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9003, 'transferType', 'in', 'transferAmount', 100000, 'code', current_setting('t.c3'))) = 'underpaid', 'underpayment unlocks nothing');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9004, 'transferType', 'in', 'transferAmount', 170000, 'code', current_setting('t.c3'))) = 'overpaid', 'overpayment unlocks and is flagged');
select pg_temp.check(api.record_bank_transaction('sepay', jsonb_build_object('id', 9005, 'transferType', 'in', 'transferAmount', 267000, 'code', null, 'content', 'MBVCB.123 ' || lower(current_setting('t.c6')) || ' thanh toan')) = 'matched', 'a code found in lower-case transfer content matches');
select pg_temp.check(api.record_bank_transaction('sepay', '{"id":9006,"transferType":"in","transferAmount":50000,"code":"CVZZZZZZZZ"}'::jsonb) = 'unmatched', 'an unknown code is unmatched');
select pg_temp.check(api.record_bank_transaction('sepay', '{"id":9007,"transferType":"out","transferAmount":20000,"content":"phi dich vu"}'::jsonb) = 'outgoing', 'money out is kept for the ledger');
select pg_temp.expect_error($q$select api.begin_learner_request('lrn-b1')$q$, '42501', 'the billing role can do nothing but record transactions');
select pg_temp.expect_error($q$select api.record_bank_transaction('sepay', '{"id":9008,"transferType":"in","transferAmount":1000.5}'::jsonb)$q$, '22023', 'a fractional amount is refused');
select pg_temp.expect_error($q$select api.record_bank_transaction('sepay', '{"transferType":"in","transferAmount":1000}'::jsonb)$q$, '22023', 'a transaction without id is refused');
select pg_temp.expect_error($q$select api.record_bank_transaction('sepay', '{"id":9.5,"transferType":"in","transferAmount":1000}'::jsonb)$q$, '22023', 'a fractional id is refused');
commit;
set role classplay_app;
begin;
select api.begin_public_request();
select pg_temp.expect_error($q$select api.record_bank_transaction('sepay', '{"id":9009,"transferType":"in","transferAmount":1}'::jsonb)$q$, '42501', 'a public request cannot record bank transactions');
select pg_temp.expect_error($q$select api.begin_service_request('admin')$q$, '42501', 'only the billing service context exists');
select pg_temp.expect_error($q$select api.begin_service_request('billing')$q$, '42501', 'the app role cannot switch to the billing service');
commit;
-- 4) Học viên thấy khoảng dùng của mình (1 tháng + 6 tháng nối tiếp = 7 tháng lịch)
begin;
select api.begin_learner_request('lrn-b1');
select pg_temp.check((select count(*) from report.my_access) = 2 and (select count(*) from report.my_access where active) = 1, 'learner 1 has two periods, one active now');
select pg_temp.check((select max(last_day)::date from report.my_access) = ((now() at time zone 'Asia/Ho_Chi_Minh')::date + interval '7 months')::date, 'renewal adds calendar months to the first purchase day');
select pg_temp.check((select min(days_left) from report.my_access where active) >= 28, 'days left counts today');
select pg_temp.check((select count(*) from report.billing_ledger) = 0, 'learners cannot read the ledger');
select pg_temp.check((select (unlocked, active, free, first_purchase) = (true, true, false, false) from report.my_entitlement), 'a paying learner is unlocked and no longer gets the first price');
select pg_temp.check((api.create_billing_order('m1')->>'amountVnd')::bigint = 62300, 'a returning learner pays the same 62,300 for 1 month');
commit;
-- 5) Quản trị: sổ + cấp + thu hồi
begin;
select api.begin_admin_request('adm-b');
select pg_temp.check((select count(*) from report.billing_ledger) = 7, 'the admin ledger lists every bank transaction once');
select pg_temp.check((select masked_email from report.billing_ledger where outcome = 'overpaid') = 'h***@example.test' and (select difference_vnd from report.billing_ledger where outcome = 'overpaid') = 10000, 'ledger shows the masked buyer and the overpaid difference');
select pg_temp.check((select last_day::date from report.billing_ledger where outcome = 'overpaid') = ((now() at time zone 'Asia/Ho_Chi_Minh')::date + interval '3 months')::date, 'ledger shows the last day unlocked by the payment');
select set_config('t.g', api.grant_access('lrn-b2', 0, 7, 'Bù lỗi thanh toán')::text, false);
select api.revoke_access(current_setting('t.g')::bigint, 'Cấp nhầm');
select pg_temp.expect_error($q$select api.revoke_access(current_setting('t.g')::bigint, 'Cấp nhầm')$q$, 'P0002', 'a period is revoked only once');
select pg_temp.expect_error($q$select api.grant_access('lrn-b2', 1, 0, '')$q$, '22023', 'a grant needs a reason');
select pg_temp.check(api.set_free_access('lrn-b3', true, 'Bạn của chủ dự án'), 'admin turns free access on');
select pg_temp.check((select free from report.admin_users where user_key = 'lrn-b3') and (select access_last_day is not null from report.admin_users where user_key = 'lrn-b1'), 'admin users list shows free accounts and the plan end');
select pg_temp.expect_error($q$select api.set_free_access('lrn-b3', true, '')$q$, '22023', 'free access needs a reason');
select pg_temp.check((select count(*) from report.admin_audit where action = 'billing.free') = 1, 'free access is audited');
commit;
begin;
select api.begin_learner_request('lrn-b2');
select pg_temp.check((select count(*) from report.my_access) = 1, 'a revoked grant no longer gives access');
select pg_temp.expect_error($q$select api.grant_access('lrn-b2', 1, 0, 'tự cấp')$q$, '42501', 'learners cannot grant themselves');
select pg_temp.expect_error($q$select * from app.access_periods$q$, '42501', 'the app role cannot read billing tables directly');
commit;
begin;
select api.begin_learner_request('lrn-b3');
select pg_temp.check((select (unlocked, active, free, first_purchase) = (true, false, true, true) from report.my_entitlement), 'a free account is unlocked without any plan and keeps the first price');
select pg_temp.expect_error($q$select api.set_free_access('lrn-b3', false, null)$q$, '42501', 'learners cannot change free access');
select pg_temp.expect_error($q$select * from app.free_accounts$q$, '42501', 'the app role cannot read free accounts directly');
commit;
reset role;
select pg_temp.check((select count(*) from app.admin_audit where action in ('billing.grant', 'billing.revoke')) = 2, 'grant and revoke are audited');
select pg_temp.check((select count(*) from app.access_periods where order_id is not null) = 3, 'each paid order opened exactly one period');
begin;
select api.begin_service_request('billing');
select api.begin_learner_request('lrn-b1');
select pg_temp.check(not app.is_billing_service(), 'a user request clears the billing service flag');
commit;
