# Tasks: add-admin-hsk-cms

## Files
- 05-source/database/70-migrations/V0010__zh-pack-edits.sql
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
- [x] Viết `90-tests/api/zh-pack-edits.test.sql` (test RLS, upsert/delete/reset/bulk apply, non-admin bị chặn, audit log).
- [x] Cài đặt `V0010__zh-pack-edits.sql`, 3 hàm `api.*`, view `report.zh_pack_edits`, cập nhật `apply-order.json`.
- Check: `pnpm test:db` (12/12 pass) & `pnpm db:apply` (local `SyncChapyVoca` + Neon `neondb` OK)

## Group 2 — Contracts & Backend API
- [x] Viết `test/admin/zh-pack-cms.int.test.ts` (list/filter/page, CRUD, 403 non-admin, Excel round-trip + từ chối formula).
- [x] Cài đặt schemas, contracts, `merge-pack.ts`, `pack-xlsx.ts`, các endpoint public & admin.
- Check: `pnpm vitest run --project server 05-source/backend/server/test/admin/zh-pack-cms.int.test.ts` (3/3 pass)

## Group 3 — API Client & Admin UI
- [x] Viết `05-source/frontend/app-admin/test/content-page.dom.test.ts` (bảng 50 dòng, mở form thêm/sửa).
- [x] Cài đặt endpoints trong `api-client`, trang `content-page.tsx`, `content-editor.tsx`, `content-import.tsx`, gắn tab "Nội dung HSK" vào `app.tsx`.
- Check: `pnpm vitest run --project dom 05-source/frontend/app-admin/test/content-page.dom.test.ts` (1/1 pass)

## Group 4 — Verify & Review
- [x] Chạy `pnpm check`, `pnpm test:db`, `pnpm build:site`, `pnpm db:apply` lên `SyncChapyVoca` và Neon `neondb`.

## Phase log
- [x] plan · 2026-11-19 · M2 của `add-zh-cms-and-starter` (Option A: `app.zh_pack_edits` overlay + Excel preview + bảng nhẹ 50 dòng/trang).
- [x] design · 2026-11-19 · Thiết kế V0010, 3 hàm `api.*`, `report.zh_pack_edits`, 7 contracts, `merge-pack` + `pack-xlsx`, tab "Nội dung HSK" trong `app-admin`.
- [x] build · 2026-11-21 · Group 1 (V0010 + 12 SQL checks + Neon/local apply) + Group 2 (7 APIs + 3/3 int tests) + Group 3 (api-client + tab Nội dung HSK + DOM test).

## Review 2026-11-21 (owner: "bỏ những thứ bất hợp lý, nâng cấp UI UX")
- [x] App học viên áp bản sửa CMS khi nạp gói từ vựng / ngữ pháp (`routes/shared/pack-edits.ts`, nạp lười từ `zh-store`): sửa thay dòng, xoá mềm bỏ dòng, thêm nối cuối (bản xem trước cấp khoá không nhận mục thêm); lỗi mạng / hết giờ 4 s → giữ gói tĩnh. Trước đó admin sửa nhưng học viên không thấy.
- [x] `packEditsVersion` băm thẳng mỗi lần, bỏ bộ đệm theo tiến trình + `invalidatePackEditsCache` (nhiều máy chủ / sửa từ nơi khác có thể trả 304 bản cũ).
- [x] Bảng Admin: hỏi lại trước khi xoá; mục đã xoá vẫn hiện (gạch ngang, nhãn "Đã xoá") để khôi phục; tìm kiếm chờ 300 ms; báo lỗi xoá/khôi phục/xuất Excel; mở form sửa → cuộn tới form; nhãn nguồn có màu; sửa class lỗi `ad-err` → `ad-error`.
- Còn lại: mục thêm tay chưa có tệp chi tiết (ví dụ/cách dùng) và chưa vào `lexicon.json` (ô tìm từ toàn trang).
