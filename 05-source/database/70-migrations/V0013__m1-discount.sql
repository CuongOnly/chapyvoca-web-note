-- @file 05-source/database/70-migrations/V0013__m1-discount.sql
-- @purpose Giá gói 1 tháng (update-paywall-offer-copy, chủ dự án duyệt 2026-11-17, hoàn tất 2026-11-30): 62.300 ₫ = giảm 30% từ niêm yết 89.000 ₫ cho MỌI học viên, bỏ giá lần đầu 49.000 ₫; đơn đã tạo giữ số tiền đã chụp. Sau này đổi giá bằng trang quản trị (api.admin_set_plan_discount)
-- @sql-object app.billing_plans (dòng m1)
-- @standards SQL-03, ADR-0019
-- @change openspec/changes/update-paywall-offer-copy
alter table app.billing_plans no force row level security; -- bảng gói chỉ cho quản trị ghi qua api.*: tạm cho chủ bảng ghi trong migration này
update app.billing_plans set price_vnd = 62300, list_price_vnd = 89000, first_price_vnd = null where code = 'm1';
alter table app.billing_plans force row level security;
