# Tasks: upgrade-learning-ux-and-roadmap

## Phase log
- `cp-plan` (2026-11-27): Chủ dự án duyệt cả 2 chặng và chốt đánh giá bắt buộc **1 lần / 1 tài khoản** sau bài học đầu tiên hoàn thành.
- `cp-build` & `cp-verify` (2026-11-27): Hoàn tất Chặng 1 & Chặng 2; `pnpm check` (shell 248.1/250 KB, zh 95.2/120 KB), `pnpm build:site`, `pnpm docs:index` xanh.
- `cp-ship` (2026-11-27): Commit & push `origin/main`.

## Files
- `05-source/frontend/app-classroom/src/routes/site/site-nav.ts`
- `05-source/frontend/app-classroom/src/routes/learn/learn.css`
- `05-source/frontend/app-classroom/src/routes/learn/learn-page.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/i18n/vi.json`
- `05-source/frontend/app-classroom/src/routes/learn/i18n/en.json`
- `05-source/frontend/app-classroom/src/features/delight/rating-dialog.tsx`
- `05-source/frontend/app-classroom/src/features/delight/i18n/rating-vi.json`
- `05-source/frontend/app-classroom/src/features/delight/i18n/rating-en.json`
- `05-source/frontend/app-classroom/src/features/delight/test/rating-ask.test.ts`
- `05-source/frontend/app-classroom/src/app/router.tsx`
- `05-source/frontend/app-classroom/src/app/app.tsx`
- `05-source/frontend/app-classroom/src/routes/roadmap/roadmap-page.tsx`
- `05-source/frontend/app-classroom/src/routes/roadmap/roadmap.css`
- `05-source/frontend/app-classroom/src/routes/roadmap/i18n/vi.json`
- `05-source/frontend/app-classroom/src/routes/roadmap/i18n/en.json`
- `05-source/frontend/app-classroom/vite.config.ts`
- `05-source/frontend/app-classroom/test/roadmap-and-nav.dom.test.ts`

## Checklist
- [x] Duyệt phương án & chốt chi tiết bảng đánh giá bắt buộc (`cp-plan`)
- [x] Chặng 1: Header + Góc học tập cân đối + tối ưu bài học + đánh giá bắt buộc 1 lần/tài khoản
- [x] Chặng 2: Lộ trình học riêng (HSK + Giao tiếp) tại `/lo-trinh`
- [x] Kiểm thử `pnpm check`, `pnpm build:site`, `pnpm docs:index` & đẩy lên `origin/main`
