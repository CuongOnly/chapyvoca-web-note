-- @file 05-source/database/30-security/billing-policies.sql
-- @purpose RLS thanh toán: gói ai cũng đọc; đơn + khoảng dùng: chính chủ đọc, quản trị đọc, dịch vụ thanh toán (webhook) ghi; sổ ngân hàng chỉ quản trị + dịch vụ thanh toán; học viên tạo đơn của chính mình; admin cấp/thu hồi khoảng dùng
-- @sql-object policies on app.billing_plans, app.billing_orders, app.bank_transactions, app.access_periods
-- @standards SEC-04, SQL-05, ADR-0019
-- @change openspec/changes/add-paywall
alter table app.billing_plans enable row level security;
alter table app.billing_plans force row level security;
create policy read_all on app.billing_plans for select using (true);
alter table app.billing_orders enable row level security;
alter table app.billing_orders force row level security;
create policy own_admin_service on app.billing_orders for all
  using (user_id = app.current_user_id() or app.is_platform_admin() or app.is_billing_service())
  with check (user_id = app.current_user_id() or app.is_billing_service());
alter table app.bank_transactions enable row level security;
alter table app.bank_transactions force row level security;
create policy admin_service on app.bank_transactions for all
  using (app.is_platform_admin() or app.is_billing_service()) with check (app.is_billing_service());
alter table app.access_periods enable row level security;
alter table app.access_periods force row level security;
create policy own_admin_service on app.access_periods for all
  using (user_id = app.current_user_id() or app.is_platform_admin() or app.is_billing_service())
  with check (app.is_platform_admin() or app.is_billing_service());
