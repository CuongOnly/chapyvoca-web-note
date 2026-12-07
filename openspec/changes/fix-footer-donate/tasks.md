# fix-footer-donate (S)

## Files
- `05-source/frontend/app-classroom/src/routes/site/site-footer.tsx`
- `05-source/frontend/app-classroom/test/site-footer-gift.dom.test.ts`
- `05-source/backend/server/src/modules/billing/create-billing-order/service.ts`
- `05-source/backend/server/src/modules/billing/create-gift/service.ts`
- `05-source/frontend/app-classroom/src/routes/checkout/pay-panel.tsx`
- `05-source/frontend/app-classroom/src/routes/checkout/gift-page.tsx`
- `05-source/frontend/app-classroom/src/routes/checkout/gift-quick.tsx`
- `05-source/backend/server/test/billing/checkout.int.test.ts`
- `05-source/backend/server/test/billing/launch-access.int.test.ts`

## Tasks
- [x] Mở khoá thủ công đơn `CVED5TNBYN` trong Neon (`paid`, cộng 1 tháng gói `m1`)
- [x] Bỏ điều kiện `!sale` ở `site-footer.tsx` để chân trang luôn hiện thẻ donate khi bật `billing.donate`
- [x] Thêm tiền tố `SEVQR ` vào nội dung chuyển khoản & QR (`des`) cho cả mua gói và tặng cỏ (yêu cầu VietinBank trên SePay)
- [x] Chạy `pnpm check` xanh (shell 171.8/250 KB, zh 96.4/120 KB)
- [x] Commit, push `origin main`, tạo bản release vào `..\chapyvoca-release`, build & push lên `CuongOnly/ChapyVoca`

## Phase log
- [x] build · 2026-12-05 · hiện lại thẻ donate ở chân trang + thêm tiền tố `SEVQR ` cho VietinBank/SePay (không cần migration DB)
- [x] verify · 2026-12-07 · `pnpm check` PASS (typecheck, lint, boundaries, i18n, tokens, test, build, scan-bundle, size-limit, js-budget)
- [x] ship · 2026-12-07 · push `origin main` + phát hành `CuongOnly/ChapyVoca` (Vercel `chapyvoca.io.vn` + Render `chapyvoca-0`)
