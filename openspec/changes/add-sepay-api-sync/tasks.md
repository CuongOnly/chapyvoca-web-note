# add-sepay-api-sync (M)

## Files
- `05-source/backend/server/src/core/config/secrets.ts`
- `05-source/backend/server/src/core/billing/sepay-sync.ts`
- `05-source/backend/server/src/modules/billing/get-billing-order/service.ts`
- `05-source/backend/server/src/modules/billing/get-gift/service.ts`
- `05-source/frontend/app-classroom/src/routes/checkout/checkout-page.tsx`
- `05-source/backend/server/test/billing/sepay-sync.int.test.ts`

## Tasks
- [x] Hỗ trợ `SEPAY_API_ACCESS` (song song `SEPAY_API_TOKEN`) trong `loadSecrets`
- [x] Tạo `core/billing/sepay-sync.ts` chủ động đọc `GET /userapi/transactions/list?limit=20` từ SePay (gộp yêu cầu + giới hạn 5 giây/lần), lọc giao dịch vào có mã `CV…`/`CG…` và ghi qua `api.record_bank_transaction` (idempotent)
- [x] Gọi `syncSepayRecent` trong `get-billing-order` và `get-gift` khi đơn còn `pending` để mở khoá và báo thành công ngay cả khi webhook chậm/lỡ
- [x] Cải thiện `checkout-page.tsx`: gọi `refreshUnlock()` khi khôi phục đơn đã trả + thêm nút "Đi học tiếp thôi!" ngay trong thẻ báo thanh toán thành công
- [x] Viết test tích hợp `sepay-sync.int.test.ts` (3/3 xanh) và chạy đủ kiểm tra (typecheck, lint, boundaries, i18n, tokens, test, build, scan-bundle, size `171.8/250 KB`)
- [x] Commit, push `origin main`, build & push `chapyvoca-release` lên `CuongOnly/ChapyVoca`

## Phase log
- [x] build · 2026-12-07 · thêm `sepay-sync.ts`, hỗ trợ `SEPAY_API_ACCESS`, nối vào `get-billing-order` & `get-gift`, thêm nút vào học ngay sau khi thanh toán
- [x] verify · 2026-12-07 · `sepay-sync.int.test.ts` 3/3 + typecheck, lint, boundaries, i18n, tokens, test, build, scan-bundle, size PASS
- [x] ship · 2026-12-07 · push `origin main` + phát hành `CuongOnly/ChapyVoca` (Vercel `chapyvoca.io.vn` + Render `chapyvoca-0`)
