-- @file 05-source/database/40-functions/api/create-billing-order.sql
-- @purpose Ghi cho hành động `create-billing-order`: học viên chọn gói → dùng lại đơn CHỜ cùng gói còn hạn (bấm lại không sinh mã mới), nếu không tạo đơn mới chụp giá + số tháng, hạn chờ 24 giờ; tối đa 5 đơn chờ mỗi người (chống spam) — trả mã, số tiền, hạn
-- @sql-object api.create_billing_order
-- @standards ADR-0019 §1–2, SQL-05, SEC-04
-- @change openspec/changes/add-paywall
create or replace function api.create_billing_order(p_plan text)
returns table (code text, plan_code text, months smallint, amount_vnd bigint, pay_by timestamptz)
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  v_plan app.billing_plans%rowtype;
  v_order app.billing_orders%rowtype;
begin
  perform app.assert_learner();
  select * into v_plan from app.billing_plans as p where p.code = p_plan and p.active;
  if not found then raise exception 'unknown plan' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('billing_order:' || app.current_user_id()));
  select * into v_order from app.billing_orders as o
  where o.user_id = app.current_user_id() and o.plan_code = v_plan.code and o.status = 'pending'
    and o.amount_vnd = v_plan.price_vnd and o.pay_by > now() + interval '1 hour'
  order by o.created_at desc limit 1;
  if not found then
    if (select count(*) from app.billing_orders as o where o.user_id = app.current_user_id() and o.status = 'pending' and o.pay_by > now()) >= 5 then
      raise exception 'too many open orders' using errcode = '54000';
    end if;
    for i in 1..3 loop
      begin
        insert into app.billing_orders (code, user_id, plan_code, months, amount_vnd, pay_by)
        values (app.new_order_code(), app.current_user_id(), v_plan.code, v_plan.months, v_plan.price_vnd, now() + interval '24 hours')
        returning * into v_order;
        exit;
      exception when unique_violation then
        if i = 3 then raise; end if;
      end;
    end loop;
  end if;
  return query select v_order.code, v_order.plan_code, v_order.months, v_order.amount_vnd, v_order.pay_by;
end $$;
