-- @file 05-source/database/20-tables/bank-transactions.sql
-- @purpose Bảng app.bank_transactions: sổ giao dịch ngân hàng (tiền vào + ra) nhận từ SePay — mã giao dịch SePay DUY NHẤT (gửi lại không ghi hai lần), số tiền VND nguyên, kết quả khớp đơn (khớp / thừa / thiếu / không mã / đã trả rồi / tiền ra); chỉ thêm, số tiền không sửa
-- @sql-object app.bank_transactions
-- @standards SQL-03, SQL-05 (idempotent theo provider_id), SQL-11, ADR-0019 §3–4
-- @change openspec/changes/add-paywall
create table app.bank_transactions (
  id             bigint generated always as identity primary key,
  provider       text not null check (provider in ('sepay')),
  provider_id    bigint not null check (provider_id > 0),
  gateway        text not null default '' check (length(gateway) <= 60),
  account_number text not null default '' check (length(account_number) <= 40),
  direction      text not null check (direction in ('in', 'out')),
  amount_vnd     bigint not null check (amount_vnd between 0 and 100000000000),
  content        text not null default '' check (length(content) <= 500),
  description    text not null default '' check (length(description) <= 500),
  code           text check (code ~ '^CV[0-9A-HJKMNP-TV-Z]{8}$'),
  reference_code text not null default '' check (length(reference_code) <= 60),
  bank_time      text not null default '' check (length(bank_time) <= 40),
  received_at    timestamptz not null default now(),
  order_id       uuid references app.billing_orders (id),
  outcome        text not null default 'unmatched' check (outcome in ('matched', 'overpaid', 'underpaid', 'unmatched', 'already_paid', 'outgoing')),
  unique (provider, provider_id)
);
create index bank_transactions_received_idx on app.bank_transactions (received_at desc, id desc);
create index bank_transactions_order_idx on app.bank_transactions (order_id);
