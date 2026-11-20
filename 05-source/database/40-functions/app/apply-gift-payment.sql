-- @file 05-source/database/40-functions/app/apply-gift-payment.sql
-- @purpose Ghi nhận tiền tặng Chapy (gọi từ api.record_bank_transaction khi mã là CG…): lượt tặng chờ → đã nhận + số tiền thật; mã lạ → 'unmatched'; đã nhận rồi → 'already_paid'. Mọi số tiền > 0 đều hợp lệ (không cố định giá).
-- @sql-object app.apply_gift_payment, app.new_gift_code
-- @standards SQL-05, SEC-04, ADR-0019
-- @change openspec/changes/add-launch-access
create or replace function app.new_gift_code() returns text language sql volatile set search_path = pg_catalog, app as $$
  select 'CG' || substr(app.new_order_code(), 3)
$$;

create or replace function app.apply_gift_payment(p_tx bigint, p_code text, p_amount bigint) returns text
language plpgsql volatile set search_path = pg_catalog, app as $$
declare
  v_gift app.gifts%rowtype;
  v_outcome text;
begin
  select * into v_gift from app.gifts as g where g.code = p_code for update;
  if not found or p_amount <= 0 then
    v_outcome := 'unmatched';
  elsif v_gift.status = 'paid' then
    v_outcome := 'already_paid';
  else
    v_outcome := 'gift';
    update app.gifts set status = 'paid', amount_vnd = p_amount, paid_at = now() where id = v_gift.id;
  end if;
  update app.bank_transactions set outcome = v_outcome, gift_id = v_gift.id where id = p_tx;
  return v_outcome;
end $$;
