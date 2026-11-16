-- @file 05-source/database/40-functions/app/apply-order-payment.sql
-- @purpose Khớp một giao dịch tiền vào với đơn theo mã: khoá dòng đơn; không có đơn → unmatched; đơn đã trả → already_paid (để admin hoàn); thiếu tiền → underpaid (không mở); đủ/thừa → mở khoảng dùng theo số tháng ĐÃ CHỤP trong đơn, đánh dấu đơn đã trả — trả kết quả
-- @sql-object app.apply_order_payment
-- @standards ADR-0019 §4, SQL-05 (một giao dịch), rule 6
-- @change openspec/changes/add-paywall
create or replace function app.apply_order_payment(p_tx bigint, p_code text, p_amount bigint) returns text
language plpgsql volatile set search_path = pg_catalog, app as $$
declare
  v_order app.billing_orders%rowtype;
  v_outcome text;
begin
  select * into v_order from app.billing_orders as o where o.code = p_code for update;
  if not found then
    v_outcome := 'unmatched';
  elsif v_order.status = 'paid' then
    v_outcome := 'already_paid';
  elsif p_amount < v_order.amount_vnd then
    v_outcome := 'underpaid';
  else
    v_outcome := case when p_amount > v_order.amount_vnd then 'overpaid' else 'matched' end;
    perform app.add_access_period(v_order.user_id, v_order.months, null, v_order.id, v_order.plan_code, null, null);
    update app.billing_orders set status = 'paid', paid_at = now() where id = v_order.id;
  end if;
  update app.bank_transactions set outcome = v_outcome, order_id = v_order.id where id = p_tx;
  return v_outcome;
end $$;
