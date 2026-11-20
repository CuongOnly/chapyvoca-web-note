-- @file 05-source/database/40-functions/api/record-bank-transaction.sql
-- @purpose Ghi cho hành động `sepay-webhook` + đối soát: một giao dịch SePay (JSON đã kiểm ở server) → lưu sổ MỘT lần theo id SePay (gửi lại → 'duplicate', không mở hai lần); tiền ra → 'outgoing'; tiền vào → tìm mã CV… (trường code, nếu trống thì trong nội dung) → app.apply_order_payment — cả quá trình trong một giao dịch
-- @sql-object api.record_bank_transaction
-- @standards ADR-0019 §3–4, SQL-05 (idempotent), SEC-04 (chỉ dịch vụ thanh toán)
-- @change openspec/changes/add-paywall
create or replace function api.record_bank_transaction(p_provider text, p_tx jsonb) returns text
language plpgsql security definer set search_path = pg_catalog, app as $$
declare
  v_id bigint;
  v_amount bigint;
  v_code text;
begin
  if not app.is_billing_service() then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(jsonb_typeof(p_tx->'id'), '') <> 'number' or coalesce(jsonb_typeof(p_tx->'transferAmount'), '') <> 'number'
     or (p_tx->>'id')::numeric <> trunc((p_tx->>'id')::numeric)
     or (p_tx->>'transferAmount')::numeric <> trunc((p_tx->>'transferAmount')::numeric)
     or coalesce(p_tx->>'transferType', '') not in ('in', 'out') then
    raise exception 'bad transaction' using errcode = '22023';
  end if;
  v_amount := (p_tx->>'transferAmount')::bigint;
  v_code := coalesce(substring(upper(coalesce(p_tx->>'code', '')) from '^C[VG][0-9A-HJKMNP-TV-Z]{8}$'),
                     substring(upper(coalesce(p_tx->>'content', '')) from 'C[VG][0-9A-HJKMNP-TV-Z]{8}')); -- CV = đơn mua gói, CG = tặng Chapy bó cỏ (add-launch-access)
  insert into app.bank_transactions (provider, provider_id, gateway, account_number, direction, amount_vnd, content, description, code, reference_code, bank_time, outcome)
  values (p_provider, (p_tx->>'id')::bigint, left(coalesce(p_tx->>'gateway', ''), 60), left(coalesce(p_tx->>'accountNumber', ''), 40),
          p_tx->>'transferType', v_amount, left(coalesce(p_tx->>'content', ''), 500), left(coalesce(p_tx->>'description', ''), 500),
          v_code, left(coalesce(p_tx->>'referenceCode', ''), 60), left(coalesce(p_tx->>'transactionDate', ''), 40),
          case when p_tx->>'transferType' = 'out' then 'outgoing' else 'unmatched' end)
  on conflict (provider, provider_id) do nothing
  returning id into v_id;
  if v_id is null then return 'duplicate'; end if;
  if p_tx->>'transferType' = 'out' then return 'outgoing'; end if;
  if v_code is null then return 'unmatched'; end if;
  if left(v_code, 2) = 'CG' then return app.apply_gift_payment(v_id, v_code, v_amount); end if;
  return app.apply_order_payment(v_id, v_code, v_amount);
end $$;
