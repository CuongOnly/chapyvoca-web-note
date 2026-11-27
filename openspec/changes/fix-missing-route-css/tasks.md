# Tasks: fix-missing-route-css

## Phase log
- `cp-plan` & `cp-design` (2026-11-27): Kiểm tra toàn bộ đồ thị CSS nạp lười của `app-classroom`, xác định 9 file thiếu import CSS + khoảng đệm dưới `.lg-gate`.
- `cp-build` & `cp-verify` (2026-11-27): Bổ sung import CSS cho 9 file + đệm `.lg-gate`; `pnpm check` (shell 248.7/250 KB), `pnpm build:site`, `pnpm docs:index` xanh.
- `cp-ship` (2026-11-27): Commit & push lên `origin/main`.

## Files
- `05-source/frontend/app-classroom/src/routes/account/profile-form.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/src/routes/shared/lock-banner.tsx`
- `05-source/frontend/app-classroom/src/routes/checkout/gift-page.tsx`
- `05-source/frontend/app-classroom/src/routes/checkout/checkout-page.tsx`
- `05-source/frontend/app-classroom/src/routes/support/support-page.tsx`
- `05-source/frontend/app-classroom/src/routes/arcade/arcade-page.tsx`
- `05-source/frontend/app-classroom/src/features/delight/celebrate.ts`
- `05-source/frontend/app-classroom/src/routes/remote/remote-page.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site.css`

## Checklist
- [x] Rà soát toàn bộ đồ thị CSS của mọi route nạp lười (`cp-plan`/`cp-design`)
- [x] Bổ sung import CSS và khoảng đệm `.lg-gate` (`cp-build`)
- [x] Chạy `pnpm check`, `pnpm build:site`, `pnpm docs:index` (`cp-verify`)
- [x] Commit, push `origin/main` và deploy Vercel (`cp-ship`)
