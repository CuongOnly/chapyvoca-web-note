# Tasks: fix-slow-sign-in

## Phase log
- [x] cp-plan · 2026-11-29 · nguyên nhân: Render ngủ + trình duyệt chờ máy chủ mới nhận tài khoản; chọn A.
- [x] cp-build · 2026-11-29 · bản tóm tắt học viên + giữ học viên khi máy chủ chưa trả lời + thử lại đăng nhập Google.
- [x] cp-test · 2026-11-29 · test/account-snapshot.dom.test.ts 5/5.
- [x] cp-verify · 2026-11-29 · pnpm check exit 0 (155/711), shell 249.2/250 KB.
- [x] cp-review · 2026-11-29 · security PASS (+ 2 Low đã áp: bỏ tên dạng email, chờ xoá bản tóm tắt khi đăng xuất).
- [x] cp-ship · 2026-11-29 · commit main; chủ dự án db:apply xong → push main (be77059).
- [x] hotfix · 2026-11-29 · UptimeRobot (HEAD /api/auth/ok) báo 500: proxy gắn thân vào HEAD → Request ném lỗi. HEAD → gọi Better Auth bằng GET không thân; test auth.int HEAD/GET = 200; security PASS → siết: HEAD chỉ cho /ok, đường khác 405.

## Files
- `05-source/frontend/app-classroom/src/app/account-snapshot.ts`
- `05-source/frontend/app-classroom/src/app/account.ts`
- `05-source/frontend/storage/src/preferences/preferences.ts` (khoá `learnerSnap`)
- `05-source/frontend/app-classroom/test/account-snapshot.dom.test.ts`
- `05-source/backend/server/src/core/auth/auth-routes.ts` (hotfix HEAD)
- `05-source/backend/server/test/core/auth.int.test.ts` (hotfix HEAD)

## Checklist
- [x] pnpm check
- [x] security-reviewer
- [x] commit; chủ dự án: db:apply (cho add-kept-levels) TRƯỚC khi push main
