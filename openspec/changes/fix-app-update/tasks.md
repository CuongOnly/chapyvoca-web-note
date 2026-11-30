# Tasks: fix-app-update

## Phase log
- [x] cp-plan · 2026-11-30 · nguyên nhân: SW "prompt" + nút chỉ ở trang lớp học; chọn A.
- [x] cp-build+test · 2026-11-30 · pwa.ts tự áp bản mới + fresh-data.ts dọn bộ đệm theo bản build; test/fresh-data.test.ts 3/3.

- [x] cp-review · 2026-11-30 · perf PASS (+ sửa: chỉ xoá gói đệm khi manifest đổi, không xoá bản sao, listener một lần, giãn hỏi bản mới).
- [x] cp-ship · 2026-11-30 · commit + push main.

## Files
- `05-source/frontend/app-classroom/src/app/pwa.ts`
- `05-source/frontend/app-classroom/src/app/fresh-data.ts`
- `05-source/frontend/app-classroom/src/build-info.d.ts`
- `05-source/frontend/app-classroom/vite.config.ts` (define `__APP_BUILD__`)
- `05-source/frontend/storage/src/preferences/preferences.ts` (khoá `appBuild`)
- `05-source/frontend/app-classroom/test/fresh-data.test.ts`

## Checklist
- [x] pnpm check
- [x] perf-reviewer
- [x] commit + push
