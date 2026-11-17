# Thiết kế

## Interfaces

- Không thêm hoặc đổi hợp đồng API. `BillingPlan` hiện có tiếp tục mang `priceVnd`, `listPriceVnd`, `perMonthVnd` và `firstPriceVnd`.
- `api.create_billing_order(plan: text) -> jsonb` tiếp tục chụp giá từ `app.billing_plans`; migration đổi dữ liệu gói m1 sang `price_vnd = 62300`, `list_price_vnd = 89000`, `first_price_vnd = null`.
- PayPanel tiếp tục dùng i18n key `checkout.waiting`; chỉ đổi nội dung bản dịch thành “Đang xử lý” / “Processing”.

## Kiểm tra tái sử dụng

| Nhu cầu | Mô-đun hiện có | Cách dùng |
|---|---|---|
| Giá gói bán có thẩm quyền | `app.billing_plans` và `report.billing_plans` | Migration chỉ cập nhật gói m1; view và API hiện có đã cung cấp giá cho trang mua gói. |
| Chụp giá khi tạo đơn | `api.create_billing_order` | Giữ nguyên logic hiện tại; bỏ `first_price_vnd` để người mua mới và khách quay lại đều trả 62.300₫. |
| Nhãn trạng thái đang chờ | `checkout.waiting` trong i18n của checkout | Đổi bản dịch vi/en, giữ nguyên `role=status` và vòng hỏi trạng thái. |
| Kiểm thử mua gói | SQL billing tests và checkout device E2E hiện có | Mở rộng kiểm thử hiện có; không tạo harness mới. |

## Tệp và chuẩn

- `05-source/database/70-migrations/V0006__m1-discount.sql` — tiêu đề `@purpose` tiếng Việt; SQL-06, ADR-0019 §1.
- `05-source/database/90-tests/api/billing.test.sql` — kiểm tra giá m1, giá lần đầu đã bỏ, và số tiền đơn; SQL-13, SEC-04, ADR-0019.
- `05-source/frontend/app-classroom/src/routes/checkout/i18n/vi.json` và `en.json` — UX-01, WCAG (trạng thái rõ ràng qua role=status), i18n.
- `06-testing/20-e2e/checkout.e2e.devices.test.ts` — UX-01, MOB-01, WCAG, ADR-0019.

## Cách tiếp cận bị loại

- Không chỉ đổi nhãn giảm giá: bài học `00-bootstrap/LESSONS.md:32` nhắc phải lấy dữ liệu ghi nhận từ nguồn đáng tin cậy, không dựa vào nội dung không đáng tin từ trình duyệt. Ở đây số tiền đơn phải lấy từ dữ liệu gói phía máy chủ để không lệch giá quảng bá.
- Không thêm logic khuyến mãi mới ở frontend hoặc API; giá gói hiện có đã là nguồn chuẩn và order service đã chụp giá.

## Ngân sách

Không thêm mã runtime, thư viện hoặc truy vấn mới. JS gzip giữ trong ngân sách shell hiện hành 250 KB; không ảnh hưởng ngân sách game hay thời gian tải.
