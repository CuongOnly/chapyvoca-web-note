# Tasks: add-quick-plans

## Phase log
- [x] cp-plan · 2026-11-27 · chủ dự án duyệt nút mua gói nhanh.
- [x] cp-build (thử) · 2026-11-27 · hộp thoại bảng gói — chủ dự án chọn "tận dụng thiết kế cũ" → bỏ, hoàn nguyên trang Mua gói.
- [x] cp-design · 2026-11-27 · MỘT nút BuyPlanButton → /mua-goi, ẩn khi chưa bán / đã có gói.
- [x] cp-build+verify · 2026-11-27 · pnpm check exit 0 (152/701); nút đầu trang nạp lười → shell 248.8/250 KB.
- [x] cp-ship · 2026-11-27 · commit trên feat/content-gate (chưa push).

## Files
- `05-source/frontend/app-classroom/src/routes/shared/buy-plan-button.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site-header.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site.css`
- `05-source/frontend/app-classroom/src/i18n/vi.json`
- `05-source/frontend/app-classroom/src/i18n/en.json`
- `05-source/frontend/app-classroom/test/buy-plan-button.dom.test.ts`

## Checklist
- [x] BuyPlanButton + gắn vào chỗ khoá và thanh đầu trang
- [x] Test + pnpm check
- [x] Commit
