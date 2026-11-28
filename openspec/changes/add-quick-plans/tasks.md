# Tasks: add-quick-plans

## Phase log
- [x] cp-plan · 2026-11-27 · chủ dự án duyệt nút mua gói nhanh.
- [x] cp-build (thử) · 2026-11-27 · hộp thoại bảng gói — chủ dự án chọn "tận dụng thiết kế cũ" → bỏ, hoàn nguyên trang Mua gói.
- [x] cp-design · 2026-11-27 · MỘT nút BuyPlanButton → /mua-goi, ẩn khi chưa bán / đã có gói.
- [x] cp-build+verify · 2026-11-27 · pnpm check exit 0 (152/701); nút đầu trang nạp lười → shell 248.8/250 KB.
- [x] cp-ship · 2026-11-27 · commit trên feat/content-gate (chưa push).
- [x] follow-up · 2026-11-28 · chủ dự án: nút không hiện vì chưa mở bán (mặc định hẹn 19/12) → chọn "mở bán gói ngay": mặc định billing.saleMode = "open" (shared/schemas settings registry); test launch-access tự đặt "free". Giá trị đã lưu trong quản trị vẫn thắng mặc định.

## Files
- `05-source/frontend/app-classroom/src/routes/shared/buy-plan-button.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site-header.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site.css`
- `05-source/frontend/app-classroom/src/i18n/vi.json`
- `05-source/frontend/app-classroom/src/i18n/en.json`
- `05-source/frontend/app-classroom/test/buy-plan-button.dom.test.ts`
- `05-source/shared/schemas/src/settings/registry.ts` (follow-up 2026-11-28)
- `05-source/backend/server/test/billing/launch-access.int.test.ts` (follow-up 2026-11-28)

## Checklist
- [x] BuyPlanButton + gắn vào chỗ khoá và thanh đầu trang
- [x] Test + pnpm check
- [x] Commit
