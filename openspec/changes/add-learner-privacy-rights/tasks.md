# add-learner-privacy-rights (M — Luật BVDLCN 91/2025/QH15 & NĐ 356/2025/NĐ-CP)

## Files
- `05-source/database/70-migrations/V0014__learner-privacy-rights.sql`
- `05-source/database/40-functions/api/learner-record-consent.sql`
- `05-source/database/40-functions/api/learner-delete-account.sql`
- `05-source/database/90-tests/api/learner-privacy-rights.test.sql`
- `05-source/database/apply-order.json`
- `05-source/shared/schemas/src/api/learner/{record-consent.contract.ts,delete-account.contract.ts,index.ts}`
- `05-source/frontend/api-client/src/endpoints/learner/{record-consent.api.ts,delete-account.api.ts,index.ts}`
- `05-source/backend/server/src/core/app/app-deps.ts`
- `05-source/backend/server/src/main.ts`
- `05-source/backend/server/src/modules/learner/record-consent/{route,service,db}.ts`
- `05-source/backend/server/src/modules/learner/delete-account/{route,service,db}.ts`
- `05-source/backend/server/src/modules/learner/index.ts`
- `05-source/backend/server/test/learner/privacy-rights.int.test.ts`
- `05-source/frontend/app-classroom/src/app/api-zone.ts`
- `05-source/frontend/app-classroom/src/i18n/{vi,en}.json`
- `05-source/frontend/app-classroom/src/routes/account/account-page.tsx`
- `05-source/frontend/app-classroom/src/routes/support/support-chat.tsx`

## Tasks
- [x] Thêm `V0014__learner-privacy-rights.sql` (`app.user_consents` + RLS `own_delete`), `api.learner_record_consent`, `api.learner_delete_account` và test SQL (277/277 PASS)
- [x] Thêm hợp đồng, api-client và 2 route server `POST /api/learner/consent` + `POST /api/learner/account/delete` (xoá cả `auth."user"` với `role = 'learner'`)
- [x] Gắn ghi nhận consent khi gửi chat hỗ trợ & nút "Xoá tài khoản & dữ liệu" (xác nhận 2 bước, 0 giây chờ) ở `/ca-nhan`
- [x] Viết test tích hợp `privacy-rights.int.test.ts` (PASS) và chạy `test:db`, `typecheck`, `lint`, `boundaries`, `i18n`, `build`, `scan-bundle`, `size` (`174.0/250 KB`) xanh

## Phase log
- [x] build · 2026-12-14 · `V0014` (`app.user_consents` + `own_delete`), `POST /api/learner/consent`, `POST /api/learner/account/delete`, nút xoá tài khoản 2 bước ở `/ca-nhan`
- [x] verify · 2026-12-14 · `test:db` 277/277, `privacy-rights.int.test.ts` PASS, typecheck 17/17, lint 0/0, boundaries, i18n, build 19 pages, scan-bundle 228+4, size `174.0/250 KB`
- [x] ship · 2026-12-14 · push `origin main` + phát hành `CuongOnly/ChapyVoca` (owner chạy `pnpm db:apply` cho `V0014` trên Neon `chapyvoca-0`)
