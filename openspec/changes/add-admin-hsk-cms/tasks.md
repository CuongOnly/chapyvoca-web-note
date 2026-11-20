# Tasks: add-admin-hsk-cms

## Files
- 05-source/database/70-migrations/V0009__zh-pack-edits.sql
- 05-source/database/40-functions/api/admin-set-pack-edit.sql
- 05-source/database/40-functions/api/admin-reset-pack-edit.sql
- 05-source/database/40-functions/api/admin-apply-pack-edits.sql
- 05-source/database/50-views/report/zh-pack-edits.sql
- 05-source/database/60-grants/grants.sql
- 05-source/database/apply-order.json
- 05-source/database/90-tests/api/zh-pack-edits.test.sql
- 05-source/shared/schemas/src/zh/zh-pack-edit.schema.ts
- 05-source/shared/schemas/src/index.ts
- 05-source/shared/schemas/src/api/admin/{get-admin-pack-items,admin-set-pack-item,admin-reset-pack-item,export-pack-items,import-pack-preview,import-pack-apply}.contract.ts
- 05-source/shared/schemas/src/api/admin/index.ts
- 05-source/shared/schemas/src/api/public/get-zh-pack-edits.contract.ts
- 05-source/shared/schemas/src/api/public/index.ts
- 05-source/backend/server/src/core/zh-packs/{merge-pack,pack-xlsx}.ts
- 05-source/backend/server/src/modules/public/get-zh-pack-edits/{route,service,db}.ts
- 05-source/backend/server/src/modules/public/index.ts
- 05-source/backend/server/src/modules/admin/{get-admin-pack-items,admin-set-pack-item,admin-reset-pack-item,export-pack-items,import-pack-preview,import-pack-apply}/{route,service,db}.ts
- 05-source/backend/server/src/modules/admin/index.ts
- 05-source/backend/server/test/admin/zh-pack-cms.int.test.ts
- 05-source/frontend/api-client/src/endpoints/admin/{get-admin-pack-items,admin-set-pack-item,admin-reset-pack-item,export-pack-items,import-pack-preview,import-pack-apply}.api.ts
- 05-source/frontend/api-client/src/endpoints/public/get-zh-pack-edits.api.ts
- 05-source/frontend/api-client/src/index.ts
- 05-source/frontend/app-admin/src/content/{content-page,content-editor,content-import}.tsx
- 05-source/frontend/app-admin/src/app.tsx
- 05-source/frontend/app-admin/src/i18n/vi.json
- 05-source/frontend/app-admin/test/content-page.dom.test.ts

## Group 1 — Database (`cp-test` + `cp-build`)
- [ ] Viết `90-tests/api/zh-pack-edits.test.sql` (test RLS, upsert/delete/reset/bulk apply, non-admin bị chặn, audit log).
- [ ] Cài đặt `V0009__zh-pack-edits.sql`, 3 hàm `api.*`, view `report.zh_pack_edits`, cập nhật `grants.sql` và `apply-order.json`.
- Check: `pnpm test:db`

## Group 2 — Contracts & Backend API
- [ ] Viết `test/admin/zh-pack-cms.int.test.ts` (list/filter/page, CRUD, 403 non-admin, ETag 304, Excel round-trip + từ chối formula/zip-bomb).
- [ ] Cài đặt schemas, contracts, `merge-pack.ts`, `pack-xlsx.ts`, các endpoint public & admin.
- Check: `pnpm vitest run --project server 05-source/backend/server/test/admin/zh-pack-cms.int.test.ts`

## Group 3 — API Client & Admin UI
- [ ] Viết `05-source/frontend/app-admin/test/content-page.dom.test.ts` (đổi gói/HSK, bảng 50 dòng, mở form thêm/sửa, xem trước import Excel).
- [ ] Cài đặt endpoints trong `api-client`, trang `content-page.tsx`, `content-editor.tsx`, `content-import.tsx`, gắn tab "Nội dung HSK" vào `app.tsx`.
- Check: `pnpm vitest run --project dom 05-source/frontend/app-admin/test/content-page.dom.test.ts`

## Group 4 — Verify & Review
- [ ] Chạy `pnpm check`, `pnpm test:db`, `pnpm build:site`, `pnpm db:apply` lên `SyncChapyVoca`, rà soát `security-reviewer`.

## Phase log
- [x] plan · 2026-11-19 · M2 của `add-zh-cms-and-starter` (Option A: `app.zh_pack_edits` overlay + Excel preview + bảng nhẹ 50 dòng/trang).
- [x] design · 2026-11-19 · Thiết kế V0009, 3 hàm `api.*`, `report.zh_pack_edits`, 7 contracts, `merge-pack` + `pack-xlsx`, tab "Nội dung HSK" trong `app-admin`.
