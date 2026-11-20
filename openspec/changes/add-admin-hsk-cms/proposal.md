# Proposal: Backend & Admin CMS quản lý Từ vựng HSK, Ngữ pháp, Động từ ly hợp, Lượng từ (M2)

## Why
- Hiện Admin mới quản lý được từ điển tra cứu (`zh_words`) và 12 nghề nghiệp (`zh_careers`), chưa thể thêm/sửa/xóa hoặc import/export Excel cho nội dung cốt lõi: **Từ vựng HSK 1–9** (`tu_vung_mau`), **Động từ ly hợp** (`dong_tu_ly_hop`), **Lượng từ** (`luong_tu`), **Từ thương mại** (`tu_thuong_mai`) và **Ngữ pháp** (`grammar`).
- Chủ sở hữu cần bảng quản trị tối ưu nhẹ (không lag khi hàng nghìn dòng), có thêm/sửa/xóa từng dòng, khôi phục bản gốc, xuất Excel và nhập Excel có xem trước.

## Options
1. **Option A (Chosen) — Bảng ghi đè `app.zh_pack_edits` (V0009) + ghép với static packs ở server**: Lưu các thao tác `upsert` (thêm/sửa) và `delete` (xóa mềm) theo `(pack_key, item_id)` trong PostgreSQL; server đọc gói tĩnh + áp bản sửa từ DB, cache 60 s + ETag/304; tái sử dụng bộ đọc/ghi Excel an toàn (`ExcelJS`) đã có.
   - *Chi phí*: 1 migration, 6 action API, 1 tab Admin. *Rủi ro*: Thấp (cùng kiến trúc `app.zh_careers`). *Tái sử dụng*: Cao (safe xlsx reader, `app.admin_audit`, `assert_platform_admin`).
2. **Option B — Tách 5 bảng riêng cho từng loại (vocab, grammar, ly_hop, luong_tu, thuong_mai)**: Trùng lặp 5 bộ SQL/API/UI, tăng gấp 5 lần khối lượng bảo trì.

## What Changes
- **DB (V0009)**: bảng `app.zh_pack_edits(pack_key, item_id, op, payload, updated_by, updated_at)` có RLS (`read_all` public, chỉ `platform_admin` ghi/xóa); `api.admin_set_pack_edit`, `api.admin_delete_pack_edit`, `api.admin_apply_pack_edits`, `report.zh_pack_edits`.
- **Server API**:
  - Public: `get-zh-pack-edits` (`GET /api/public/zh-pack-edits/:packKey`, hỗ trợ `ETag` → `304`).
  - Admin: `get-admin-pack-items` (lọc + phân trang 50 dòng/trang), `admin-upsert-pack-item` (thêm/sửa), `admin-remove-pack-item` (xóa mềm hoặc khôi phục bản gốc), `export-pack-items` (`.xlsx`), `import-pack-preview` (kiểm lỗi từng dòng), `import-pack-apply` (áp dụng 1 transaction).
- **Admin UI (`app-admin`)**: Tab **"Nội dung HSK"** — bộ lọc loại gói + cấp HSK + tìm kiếm, bảng nhẹ 50 dòng/trang, modal thêm/sửa, nút Xóa / Khôi phục bản gốc, Xuất Excel, Nhập Excel có xem trước.

## Out of scope
- Mục Mở đầu trước HSK 1 (thuộc M3 `add-zh-starter-module`).
- Bổ sung hội thoại/bài chuyên ngành cho 12 nghề (thuộc M4 `enrich-career-lessons`).
