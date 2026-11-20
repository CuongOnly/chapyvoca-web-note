-- @file 05-source/database/70-migrations/V0009__gifts-ratings.sql
-- @purpose (1) "Tặng Chapy bó cỏ tươi" (add-launch-access, owner 2026-11-19): ủng hộ qua SePay như mua gói nhưng KHÔNG cố định số tiền — mỗi lượt tặng có mã CG + 8 ký tự (ghi trong nội dung chuyển khoản), webhook khớp mã → ghi số tiền thật nhận được. Khách chưa đăng nhập cũng tặng được (user_id null). Giao dịch ngân hàng nhận thêm mã CG + kết quả 'gift'.
-- @sql-object app.gifts, app.bank_transactions (code, outcome, gift_id), app.app_ratings
-- @standards SQL-03, SEC-04, ADR-0019
-- @change openspec/changes/add-launch-access
create table app.gifts (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique check (code ~ '^CG[0-9A-HJKMNP-TV-Z]{8}$'),
  user_id    text check (user_id is null or length(user_id) between 1 and 64),
  status     text not null default 'pending' check (status in ('pending', 'paid')),
  amount_vnd bigint check (amount_vnd is null or amount_vnd between 0 and 100000000000),
  created_at timestamptz not null default now(),
  paid_at    timestamptz
);
create index gifts_paid_idx on app.gifts (paid_at desc) where status = 'paid';
alter table app.gifts enable row level security;
alter table app.gifts force row level security;
-- chỉ đi qua hàm api.* (vai trò app không có quyền bảng): tạo lượt chờ, đọc trạng thái theo mã, dịch vụ thanh toán ghi nhận
create policy read_all on app.gifts for select using (true);
create policy create_pending on app.gifts for insert with check (status = 'pending' and amount_vnd is null);
create policy service_pay on app.gifts for update using (app.is_billing_service()) with check (app.is_billing_service());

alter table app.bank_transactions drop constraint bank_transactions_code_check;
alter table app.bank_transactions add constraint bank_transactions_code_check check (code ~ '^C[VG][0-9A-HJKMNP-TV-Z]{8}$');
alter table app.bank_transactions drop constraint bank_transactions_outcome_check;
alter table app.bank_transactions add constraint bank_transactions_outcome_check check (outcome in ('matched', 'overpaid', 'underpaid', 'unmatched', 'already_paid', 'outgoing', 'gift'));
alter table app.bank_transactions add column gift_id uuid references app.gifts (id);

-- Đánh giá 5 sao (add-launch-access): học viên (hoặc khách) đánh giá trang sau khi xong một phần / khi tặng Chapy bó cỏ — sao 1..5 + lời nhắn tuỳ chọn + nơi đánh giá; chỉ ghi qua api.submit_rating, chỉ quản trị đọc
create table app.app_ratings (
  id         bigint generated always as identity primary key,
  user_id    text check (user_id is null or length(user_id) between 1 and 64),
  stars      smallint not null check (stars between 1 and 5),
  comment    text not null default '' check (length(comment) <= 1000),
  context    text not null default '' check (context ~ '^[a-z0-9:._-]{0,60}$'),
  created_at timestamptz not null default now()
);
create index app_ratings_created_idx on app.app_ratings (created_at desc);
alter table app.app_ratings enable row level security;
alter table app.app_ratings force row level security;
create policy admin_read on app.app_ratings for select using (app.is_platform_admin());
create policy anyone_insert on app.app_ratings for insert with check (true);
