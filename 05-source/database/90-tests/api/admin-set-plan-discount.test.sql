-- @file 05-source/database/90-tests/api/admin-set-plan-discount.test.sql
-- @purpose Quản trị đặt % giảm từng gói (admin-configure-plan-discounts): chỉ platform_admin đã bật TOTP (học viên, quản trị chưa TOTP, ghi thẳng bảng đều bị chặn); % ngoài 0–99, giá dưới 1.000 ₫, gói lạ bị từ chối; giá = niêm yết × (100 − %); chỉ đổi đúng gói đó; ghi nhật ký; giá lần đầu không còn thấp hơn giá bán thì bỏ; đơn mới dùng giá mới, đơn đã tạo giữ số tiền cũ
-- @sql-object tests
-- @standards CC-13, TS-03 (dữ liệu giả), SEC-04
-- @change openspec/changes/admin-configure-plan-discounts
reset role;
insert into auth."user" (id, name, email, role) values ('pd-l', 'Học Viên Giá', 'pdl@example.test', 'learner');
insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('pd-a', 'Quản Trị Giá', 'pda@example.test', 'platform_admin', true), ('pd-n', 'Quản Trị Chưa TOTP', 'pdn@example.test', 'platform_admin', false);
create temp table pd_before as select code, price_vnd, first_price_vnd from app.billing_plans;
grant select on pd_before to classplay_app;
set role classplay_app;
begin;
select api.begin_learner_request('pd-l');
select set_config('t.pd_order', (api.create_billing_order('m3')->>'amountVnd'), false);
select pg_temp.expect_error($q$select api.admin_set_plan_discount('m3', 10)$q$, '42501', 'a learner cannot change plan prices');
commit;
begin;
select api.begin_admin_request('pd-n');
select pg_temp.expect_error($q$select api.admin_set_plan_discount('m3', 10)$q$, '42501', 'an admin without TOTP cannot change plan prices');
commit;
begin;
select pg_temp.expect_error($q$update app.billing_plans set price_vnd = 1000 where code = 'm3'$q$, '42501', 'the app role cannot write plan prices directly');
commit;
begin;
select api.begin_admin_request('pd-a');
select pg_temp.check(api.admin_set_plan_discount('m3', 50) = 133500, 'm3 at 50% off 267,000 costs 133,500');
select pg_temp.check((select price_vnd from report.billing_plans where code = 'm3') = 133500, 'the public plan list shows the new price');
select pg_temp.check((select count(*) from report.billing_plans as p join pd_before as b using (code) where p.code <> 'm3' and p.price_vnd <> b.price_vnd) = 0, 'other plans are unchanged');
select pg_temp.check((select (detail->>'percent')::int = 50 and (detail->>'newPrice')::bigint = 133500 from report.admin_audit where action = 'billing.plan.discount' and target = 'm3' order by at desc limit 1), 'the change is written to the admin audit log');
select pg_temp.check(api.admin_set_plan_discount('m1', 30) = 62300, 'm1 at 30% off 89,000 costs 62,300');
select pg_temp.check((select first_price_vnd from report.billing_plans where code = 'm1') is not distinct from (select first_price_vnd from pd_before where code = 'm1'), 'a first-purchase price still below the new price is kept');
select pg_temp.check(api.admin_set_plan_discount('m1', 60) = 35600, 'm1 at 60% off costs 35,600');
select pg_temp.check((select first_price_vnd from report.billing_plans where code = 'm1') is null, 'a first-purchase price no longer below the price is dropped');
select pg_temp.expect_error($q$select api.admin_set_plan_discount('m3', 100)$q$, '23514', 'percent above 99 is refused');
select pg_temp.expect_error($q$select api.admin_set_plan_discount('m3', -1)$q$, '23514', 'a negative percent is refused');
select pg_temp.expect_error($q$select api.admin_set_plan_discount('zz9', 10)$q$, '42501', 'an unknown plan is refused');
select pg_temp.expect_error($q$select api.admin_set_plan_discount('m1', 99)$q$, '23514', 'a price under 1,000 VND is refused');
commit;
begin;
select api.begin_learner_request('pd-l');
select pg_temp.check((select amount_vnd from report.my_billing_orders where plan_code = 'm3' order by created_at limit 1) = current_setting('t.pd_order')::bigint, 'an order made before keeps its captured amount');
commit;
reset role;
update app.billing_plans as p set price_vnd = b.price_vnd, first_price_vnd = b.first_price_vnd from pd_before as b where b.code = p.code; -- trả giá về cho các test sau
set role classplay_app;
