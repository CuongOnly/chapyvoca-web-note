# Tasks: progressive-or-paid-unlock-curtain

## Phase log
- `cp-build` & `cp-verify` (2026-11-27): Hoàn tất `learning.unlockMode = "progressive_or_paid"` + `unlockPercent = 100`, che mờ sau 2 hàng đầu ở mọi góc học, khóa tuần tự 100% chủ đề Giao tiếp và lời trêu Chapy kèm nút mua gói; `pnpm check` (shell 248.3/250 KB, zh 96.6/120 KB), `pnpm build:site`, `pnpm docs:index` xanh.
- `cp-ship` (2026-11-27): Commit & push `origin/main`.

## Files
- `05-source/shared/schemas/src/settings/registry.ts`
- `05-source/shared/schemas/test/settings-registry.test.ts`
- `05-source/shared/domain/src/zh/access-rules.ts`
- `05-source/shared/domain/src/index.ts`
- `05-source/shared/domain/test/access-rules.test.ts`
- `05-source/frontend/app-admin/src/i18n/vi.json`
- `05-source/frontend/app-admin/src/i18n/en.json`
- `05-source/frontend/app-classroom/src/routes/shared/level-gate.ts`
- `05-source/frontend/app-classroom/src/routes/shared/lock-i18n/vi.json`
- `05-source/frontend/app-classroom/src/routes/shared/lock-i18n/en.json`
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/deck-view.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/text-views.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/topic-picker.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/learn.css`
- `05-source/frontend/app-classroom/test/level-progression-gate.dom.test.ts`

## Checklist
- [x] Kiểm tra SePay webhook & cơ chế hết hạn gói trên server
- [x] Cập nhật cấu hình quản trị & luật mở khóa tuần tự / mua gói trong domain
- [x] Che mờ sau 2 hàng đầu ở mọi góc học + khóa chủ đề Giao tiếp + Chapy trêu & nút mua gói
- [x] Chạy `pnpm check`, `pnpm build:site`, `security-reviewer` & đẩy lên `origin/main`
