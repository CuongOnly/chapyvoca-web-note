-- @file 05-source/database/70-migrations/V0012__plan-discount-admin.sql
-- @purpose Cho quản trị (platform_admin đã bật TOTP) cập nhật giá gói qua api.admin_set_plan_discount: bảng gói trước chỉ có chính sách đọc (RLS ép buộc) nên hàm SECURITY DEFINER cũng không ghi được
-- @sql-object policy admin_update on app.billing_plans
-- @standards SQL-03, SEC-04 (chỉ platform_admin ghi; app role vẫn không có quyền bảng), ADR-0019
-- @change openspec/changes/admin-configure-plan-discounts
create policy admin_update on app.billing_plans for update to classplay_owner using (app.is_platform_admin()) with check (app.is_platform_admin()); -- chỉ chủ bảng (hàm api.* SECURITY DEFINER) — một quyền bảng lỡ cấp sau này cũng không mở đường ghi
