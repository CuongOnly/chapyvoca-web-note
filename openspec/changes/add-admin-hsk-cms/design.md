# Design: add-admin-hsk-cms

## Interfaces
- **SQL (`05-source/database/`)** (`@standards SQL-01..06, SEC-04, SEC-24, ADR-0006`):
  - `70-migrations/V0009__zh-pack-edits.sql`: bảng `app.zh_pack_edits` (`pack_key text`, `item_id int`, `op text check (op in ('upsert','delete'))`, `payload jsonb`, `updated_by text`, `updated_at timestamptz`, PK `(pack_key, item_id)`).
  - `40-functions/api/admin-set-pack-edit.sql`: `api.admin_set_pack_edit(p_pack_key text, p_item_id int, p_op text, p_payload jsonb)` → `void` (SECURITY DEFINER, `assert_platform_admin()`, ghi `app.admin_audit`).
  - `40-functions/api/admin-reset-pack-edit.sql`: `api.admin_reset_pack_edit(p_pack_key text, p_item_id int)` → `void` (xóa bản ghi đè để khôi phục bản gốc).
  - `40-functions/api/admin-apply-pack-edits.sql`: `api.admin_apply_pack_edits(p_pack_key text, p_rows jsonb)` → `int` (áp hàng loạt từ import Excel trong 1 transaction, giới hạn ≤ 6 000 dòng, ghi 1 dòng audit).
  - `50-views/report/zh-pack-edits.sql`: `report.zh_pack_edits` (chỉ đọc công khai các cột `pack_key, item_id, op, payload, updated_at`).
- **Schemas (`05-source/shared/schemas/src/api/admin/` & `public/`)** (`@standards TS-02, SEC-24`):
  - `ZhPackKey`: `vocab:<deck>:<level>` hoặc `grammar:<level>` (regex chặt, không path traversal).
  - `ZhPackVocabItem`: `{ id: number; zh: string; pinyin: string; hanViet: string; meaning: string; wordType: string; lesson: string; examples?: string; usage?: string }`
  - `ZhPackGrammarItem`: `{ id: number; title: string; explanation: string; examples: string }`
  - Contracts: `get-zh-pack-edits.contract.ts`, `get-admin-pack-items.contract.ts`, `admin-set-pack-item.contract.ts`, `admin-reset-pack-item.contract.ts`, `export-pack-items.contract.ts`, `import-pack-preview.contract.ts`, `import-pack-apply.contract.ts`.
- **Server (`05-source/backend/server/src/modules/admin/` & `public/`)** (`@standards SEC-04, SEC-14, SEC-24, ALG`):
  - Helper dùng chung `core/zh-packs/merge-pack.ts`: đọc gói tĩnh theo `packKey`, ghép bản ghi đè từ `report.zh_pack_edits`, đánh dấu nguồn (`"base" | "edited" | "added"`), hỗ trợ lọc + phân trang (`page`, `pageSize <= 100`).
  - Helper `core/zh-packs/pack-xlsx.ts`: tái sử dụng `core/excel/safe-read-xlsx.ts` (chống zip-bomb & công thức) để export/import `.xlsx` cho cả Vocab và Grammar.
- **Admin UI (`05-source/frontend/app-admin/src/content/`)** (`@standards UX, MOB-01..12, CC-01`):
  - `content-page.tsx`: chọn loại gói (`Từ vựng HSK`, `Động từ ly hợp`, `Lượng từ`, `Từ thương mại`, `Ngữ pháp`), cấp HSK, ô tìm kiếm, bảng nhẹ 50 dòng/trang, nút Xuất/Nhập Excel.
  - `content-editor.tsx`: form thêm/sửa 1 dòng (tự đổi trường theo Vocab vs Grammar).
  - `content-import.tsx`: chọn `.xlsx` → preview lỗi theo dòng / thống kê thêm-sửa-bỏ qua → áp dụng.

## Reuse check
| Need | Existing module | Decision |
| --- | --- | --- |
| Đọc `.xlsx` an toàn (chống zip-bomb/formula) | `05-source/backend/server/src/core/excel/safe-read-xlsx.ts` | Tái sử dụng trực tiếp |
| Ghi `.xlsx` với ExcelJS | Mẫu từ `modules/admin/export-words/` & `export-career/` | Tái sử dụng mẫu + `exceljs` đã có |
| Đọc gói tĩnh từ `public/packs/zh/` | Mẫu từ `modules/public/get-zh-pack/` | Tái sử dụng resolver đường dẫn gói tĩnh |
| Audit log quản trị | `api.admin_log` / `app.admin_audit` | Tái sử dụng trực tiếp |
| Bảng quản trị nhẹ 50 dòng/trang | Mẫu phân trang từ `app-admin/src/careers/career-detail.tsx` | Tái sử dụng mẫu (không thêm thư viện bảng) |

## Rejected approaches
- Không nạp toàn bộ 6 000 dòng vào DOM cùng lúc (gây chậm trên máy yếu) — luôn phân trang 50 dòng ở server.
- Không đọc đường dẫn tệp trực tiếp từ tham số URL (tránh path traversal SEC-24) — chỉ ánh xạ qua enum `ZH_DECKS` + `ZH_LEVELS`.

## Budgets affected
- `app-classroom`: **+0 B** trong M2 (hoặc ≤ 0.6 KB trong `zone-learn` khi ghép `get-zh-pack-edits`).
- `app-admin`: tách biệt hoàn toàn khỏi `app-classroom` (đã xác minh ở M1).
