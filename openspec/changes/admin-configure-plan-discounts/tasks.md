# Tasks

## Files

- `05-source/shared/schemas/src/api/admin/admin-set-plan-discount.contract.ts`
- `05-source/shared/schemas/src/api/admin/index.ts`
- `05-source/shared/schemas/test/admin-plan-discount.contract.test.ts`
- `05-source/frontend/api-client/src/endpoints/admin/admin-set-plan-discount.api.ts`
- `05-source/frontend/api-client/src/endpoints/admin/index.ts`
- `05-source/backend/server/src/modules/admin/admin-set-plan-discount/route.ts`
- `05-source/backend/server/src/modules/admin/admin-set-plan-discount/service.ts`
- `05-source/backend/server/src/modules/admin/admin-set-plan-discount/db.ts`
- `05-source/backend/server/src/modules/admin/index.ts`
- `05-source/database/40-functions/api/admin-set-plan-discount.sql`
- `05-source/database/90-tests/api/admin-set-plan-discount.test.sql`
- `05-source/frontend/app-admin/src/settings/settings-page.tsx`
- `05-source/frontend/app-admin/src/settings/plan-discounts.tsx`
- `05-source/frontend/app-admin/src/i18n/vi.json`
- `05-source/frontend/app-admin/src/i18n/en.json`
- `05-source/frontend/app-admin/test/plan-discounts.dom.test.ts`

## Tasks

### Hợp đồng và client admin

- [x] Thêm hợp đồng POST cho mã gói và phần trăm nguyên 0–99; kiểm tra input/output nghiêm ngặt và export qua barrel.
- [x] Thêm api-client action dùng request chung; giữ nguyên API công khai danh sách gói.
- [x] Thêm kiểm thử schema cho phần trăm hợp lệ, ngoài khoảng và giá trị thập phân; chạy `pnpm check`.

### Endpoint và cập nhật dữ liệu có audit

- [x] Thêm route/service/db theo action `admin-set-plan-discount`; route chỉ nhận platform admin, service mở giao dịch admin, db gọi đúng một `api.*`.
- [x] Thêm SQL function security definer kiểm `app.assert_platform_admin()`, tính giá từ giá niêm yết, từ chối giá dưới 1.000₫, cập nhật đúng một gói và ghi audit trong cùng giao dịch.
- [x] Thêm SQL coverage cho quyền, khoảng phần trăm, giá tối thiểu, audit, giá từng gói và đơn mới; đơn đã tạo giữ snapshot. Chạy `pnpm check`.

### Giao diện quản trị

- [x] Thêm mục từng gói vào trang cài đặt hiện có; nạp gói bằng `getBillingPlans`, cho admin sửa phần trăm và xem giá mới trước khi lưu.
- [x] Thêm bản dịch Việt/Anh và DOM test cho lưu thành công, lỗi validation, 403 và không đổi các gói khác; chạy `pnpm check`.

### Cổng workflow

- [x] Chạy `pnpm spec:validate`, `pnpm test:conformance` và ghi bằng chứng verify trước review.

## Phase log

- [x] plan · 2026-11-17 · đề xuất admin đặt mức giảm nguyên 0–99% theo gói; máy chủ tính giá, kiểm giá tối thiểu, ghi audit và áp dụng cho đơn mới
- [x] design · 2026-11-17 · tái sử dụng API danh sách gói, adminRoute, kiểm quyền DB và audit; đặc tả admin/paywall; `pnpm spec:validate` đạt 61/61
- [x] test

- [x] build+test · 2026-11-30 · V0012 (chính sách admin_update — bảng gói chỉ có chính sách đọc nên thiết kế cũ "không cần migration" là sai), api.admin_set_plan_discount (+ bỏ giá lần đầu khi không còn thấp hơn giá bán), hợp đồng/client/route, mục Giá các gói trong trang cài đặt; test SQL + DOM xanh.
- [x] review · 2026-11-30 · security PASS (+ áp: chính sách chỉ cho classplay_owner, test quản trị chưa TOTP / ghi thẳng bảng); pnpm check xanh.
- [x] ship · 2026-11-30 · commit main; push sau khi chủ dự án db:apply (V0012, V0013).
