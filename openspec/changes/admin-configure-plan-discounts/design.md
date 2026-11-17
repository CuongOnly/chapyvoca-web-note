# Thiết kế

## Interfaces

- Hợp đồng mới `adminSetPlanDiscountContract`: `POST /api/admin/billing-plans/discount`; input `{ code: string, discountPercent: integer 0..99 }`; response `{ code, listPriceVnd, priceVnd }`.
- Client mới `adminSetPlanDiscount(input, options): Promise<ApiResult<...>>`; dùng request/Zod chung. Giao diện nạp danh sách qua `getBillingPlans()` hiện có; suy ra phần trăm hiện tại từ `priceVnd` và `listPriceVnd`.
- Hàm SQL mới `api.admin_set_plan_discount(p_code text, p_discount_percent integer) -> bigint`; kiểm `app.assert_platform_admin()`, tính giá từ `list_price_vnd` theo làm tròn đến đồng gần nhất, từ chối giá dưới 1.000₫, cập nhật đúng một gói và ghi audit cùng giao dịch.
- Đơn mới tiếp tục dùng `api.create_billing_order`; đơn đang chờ/đã tạo giữ số tiền snapshot. Public `get-billing-plans` không đổi hợp đồng.
- Giá niêm yết hiện tại đều chia hết cho 100 nên mức giảm nguyên có thể khôi phục chính xác từ giá niêm yết và giá bán hiện lưu; mức phần trăm được giữ tại trang sau khi lưu và nạp lại từ hai giá khi mở lại.

## Kiểm tra tái sử dụng

| Nhu cầu | Mô-đun hiện có | Cách dùng |
|---|---|---|
| Console admin | `app-admin/src/settings/settings-page.tsx` | Thêm mục quản lý gói trong trang cài đặt hiện có, không thêm route hoặc shell mới. |
| Danh sách gói hiện tại | `api-client` `getBillingPlans` | Đọc giá niêm yết và giá bán đã lưu; không thêm endpoint đọc mới. |
| API ghi chỉ dành cho admin | Hợp đồng, `adminRoute`, `withAdminRequest`, `core/db/call-function` | Theo đúng mẫu `admin-set-assistant-settings`; không ghi SQL trong TypeScript. |
| Kiểm quyền và ghi audit | `app.assert_platform_admin()` và `app.admin_audit` | Kiểm lại quyền trong DB; ghi actor, plan code, mức cũ/mới và thời điểm nguyên tử. |
| Test admin | `app-admin/test/*`, `database/90-tests/api/*` | Mở rộng harness DOM và SQL hiện có, không tạo harness runtime mới. |

## Tệp và chuẩn

- Schema contract + admin barrel: `05-source/shared/schemas/src/api/admin/admin-set-plan-discount.contract.ts`, `05-source/shared/schemas/src/api/admin/index.ts` — SEC-01, TS-03, CC-12.
- Client + barrel: `05-source/frontend/api-client/src/endpoints/admin/admin-set-plan-discount.api.ts`, `05-source/frontend/api-client/src/endpoints/admin/index.ts` — TS-03, CC-05, CC-12.
- Server action + barrel: `05-source/backend/server/src/modules/admin/admin-set-plan-discount/{route,service,db}.ts`, `05-source/backend/server/src/modules/admin/index.ts` — SEC-01, SEC-04, SQL-09, CC-12, ADR-0006.
- SQL + tests: `05-source/database/40-functions/api/admin-set-plan-discount.sql`, `05-source/database/90-tests/api/admin-set-plan-discount.test.sql` — SQL-02, SQL-03, SQL-06, SQL-13, SEC-04, ADR-0006, ADR-0013.
- Admin UI + tests: `05-source/frontend/app-admin/src/settings/settings-page.tsx`, `settings/plan-discounts.tsx`, `src/i18n/vi.json`, `src/i18n/en.json`, `test/plan-discounts.dom.test.ts` — SEC-04, UX-01, MOB-01, MOB-04, WCAG, rule 7.
- No `05-source/shared/contracts` change and no database column/migration is needed; the existing `price_vnd` remains authoritative.

## Cách tiếp cận bị loại

- Không tính giá trong trình duyệt hay chỉ đổi nhãn giảm: `00-bootstrap/LESSONS.md:32` ghi “when a trusted source exists, record ITS data and take only the lookup id from the untrusted message.” Giá thanh toán phải lấy từ nguồn máy chủ có thẩm quyền.
- Không lưu phần trăm dưới dạng site setting chung: giá là dữ liệu billing, cần kiểm tra quyền và cập nhật cùng audit trong một giao dịch cơ sở dữ liệu.

## Ngân sách

Admin nằm trong bundle riêng `/admin/`; không thêm mã vào classroom shell. Không thêm thư viện, truy vấn đọc mới hoặc thay đổi ngân sách game/classroom. Nút lưu chỉ chạy theo thao tác admin, không polling.
