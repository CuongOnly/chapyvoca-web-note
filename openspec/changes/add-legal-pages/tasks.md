# add-legal-pages (M — Hướng miễn phí không thu tiền giống sotaygiaothong.io.vn)

## Files
- `05-source/shared/schemas/src/settings/registry.ts`
- `05-source/shared/schemas/test/settings-registry.test.ts`
- `05-source/frontend/app-admin/src/i18n/{vi,en}.json`
- `05-source/frontend/app-classroom/src/i18n/{vi,en}.json`
- `05-source/frontend/app-classroom/src/routes/legal/{legal-page.tsx,legal-content.ts,legal.css}`
- `05-source/frontend/app-classroom/src/routes/shared/consent-check.tsx`
- `05-source/frontend/app-classroom/src/app/{router.tsx,app.tsx,seo.ts,learn-gate.tsx}`
- `05-source/frontend/app-classroom/vite.config.ts`
- `05-source/frontend/app-classroom/src/routes/site/{site-footer.tsx,site.css}`
- `05-source/frontend/app-classroom/src/routes/account/account-page.tsx`
- `05-source/frontend/app-classroom/src/routes/checkout/{checkout-page.tsx,gift-page.tsx}`
- `05-source/frontend/app-classroom/test/legal-pages.dom.test.ts`

## Tasks
- [x] Chuyển mặc định sang 100% miễn phí không thu tiền (`billing.saleMode = "free"`, `billing.donate = false`, `learning.unlockMode = "free"`), ẩn toàn bộ nút mua gói / QR ủng hộ khi tắt
- [x] Thêm 2 trang pháp lý công khai (`/chinh-sach-bao-mat`, `/dieu-khoan`) theo mẫu `sotaygiaothong.io.vn` + nhóm cài đặt `legal` trong `/admin` + gắn liên kết ở chân trang
- [x] Thêm ô checkbox đồng ý tự nguyện (không tick sẵn — Luật 91/2025/QH15) trước nút đăng nhập Google và nút "Tải dữ liệu cá nhân (JSON)" tức thì ở `/ca-nhan`
- [x] Chạy đủ kiểm tra xanh (`typecheck`, `lint`, `boundaries`, `i18n`, `tokens`, `test`, `build`, `scan-bundle`, `size` shell `173.3/250 KB`, `zone-legal` `3.2 KB`)
- [x] Commit, push `origin main` và phát hành lên `chapyvoca.io.vn`

## Phase log
- [x] build · 2026-12-10 · chuyển sang mô hình miễn phí không thu tiền giống `sotaygiaothong.io.vn`, thêm 2 trang pháp lý, ô consent không tick sẵn, nút tải dữ liệu JSON
- [x] verify · 2026-12-10 · typecheck 17/17, lint 0/0, boundaries, i18n, tokens, tests, build 19 pages, scan-bundle 227+4 clean, size 173.3/250 KB PASS
- [x] ship · 2026-12-10 · push `origin main` + đồng bộ sang `CuongOnly/ChapyVoca` để triển khai lên `chapyvoca.io.vn` + Render `chapyvoca-0`
