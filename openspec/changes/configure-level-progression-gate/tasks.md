# Tasks: configure-level-progression-gate

## Phase log
- `cp-plan` (2026-11-21): Đã duyệt phương án Option A; chốt luật: chọn HSK 3 → mở sẵn HSK 1–4 (HSK 5+ khóa 70% cấp trước), ẩn mua gói khi chưa đạt tiến độ và chỉ hiện mua gói sau khi mở được cấp đó.
- `cp-design` (2026-11-21): Hoàn tất `design.md` và danh sách file; chuyển sang `cp-test`.
- `cp-test` (2026-11-21): Viết test đỏ cho schemas (`settings-registry.test.ts`), domain (`access-rules.test.ts`), DOM (`level-progression-gate.dom.test.ts`) — xác nhận 6/6 fail trước khi cài đặt.
- `cp-build` & `cp-verify` (2026-11-21): Cài đặt đủ 16 file; `pnpm check` (typecheck 17/17, lint 0, boundaries, i18n, tokens, test, build, scan-bundle, size shell 249.1/250 KB), `pnpm build:site`, `pnpm docs:index` xanh.
- `cp-review` (2026-11-21): `security-reviewer` PASS (0 findings).
- `cp-ship` (2026-11-21): Cập nhật `STATE.md`, `09-docs/INDEX.md`, commit & push lên `origin/main`.

## Files
- `05-source/shared/schemas/src/settings/registry.ts`
- `05-source/shared/schemas/test/settings-registry.test.ts`
- `05-source/shared/domain/src/zh/access-rules.ts`
- `05-source/shared/domain/src/index.ts`
- `05-source/shared/domain/test/access-rules.test.ts`
- `05-source/frontend/app-admin/src/i18n/vi.json`
- `05-source/frontend/app-admin/src/i18n/en.json`
- `05-source/frontend/app-classroom/src/app/learn-gate.tsx`
- `05-source/frontend/app-classroom/src/routes/account/profile-form.tsx`
- `05-source/frontend/app-classroom/src/routes/shared/level-gate.ts`
- `05-source/frontend/app-classroom/src/routes/shared/lock-banner.tsx`
- `05-source/frontend/app-classroom/src/routes/shared/locked-help.tsx`
- `05-source/frontend/app-classroom/src/routes/shared/lock-i18n/vi.json`
- `05-source/frontend/app-classroom/src/routes/shared/lock-i18n/en.json`
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/src/i18n/vi.json`
- `05-source/frontend/app-classroom/src/i18n/en.json`
- `05-source/frontend/app-classroom/test/level-progression-gate.dom.test.ts`

## Checklist
- [x] Duyệt phương án & chốt luật biên HSK + khóa gói (`cp-plan`)
- [x] Viết `design.md` và danh sách file (`cp-design`)
- [x] Viết test đỏ trước cho domain, schemas, UI (`cp-test`)
- [x] Triển khai theo `tasks.md` (`cp-build`)
- [x] Chạy `pnpm check`, `pnpm build:site`, `pnpm size`, `pnpm i18n:check` (`cp-verify`)
- [x] Chạy `security-reviewer` (`cp-review`)
- [x] Cập nhật `STATE.md`, `09-docs/INDEX.md`, commit & push (`cp-ship`)
