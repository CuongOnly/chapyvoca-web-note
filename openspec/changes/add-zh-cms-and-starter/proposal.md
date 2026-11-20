# Proposal: Quản trị nội dung HSK/Chuyên ngành, Phần Mở đầu (trước HSK 1) & Tách Admin trên `chapyvoca.io.vn`

## Why
- Sau `add-career-content`, trang quản trị mới chỉnh được từ điển tra cứu và 12 nghề nghiệp; chưa quản lý (thêm/sửa/xóa, import/export Excel) từ vựng theo từng gói HSK, ngữ pháp, động từ ly hợp, lượng từ.
- Người mới bắt đầu cần mục **Mở đầu** (trước HSK 1) học Pinyin, thanh điệu, bộ thủ và quy tắc cơ bản.
- 12 ngành nghề đã có từ vựng + mẫu câu từ `ĐSDS.xlsx`/`Workbook2`, cần bổ sung thêm bài chuyên ngành và hội thoại thực tế.
- `app-admin` đã tách biệt trong mã nguồn nhưng `vercel.json` chưa gắn `/admin/` lên `chapyvoca.io.vn`.

## Options
1. **Option A (Chosen) — Overlay DB + Static Packs + Admin tách biệt tại `chapyvoca.io.vn/admin/`**: Giữ static packs cho tốc độ tải & offline; lưu bản thêm/sửa/xóa ẩn của Admin trong PostgreSQL (`app.zh_*` + ETag/version); tái sử dụng bộ đọc/ghi Excel an toàn (`ExcelJS` + preview) từ `add-dictionary-excel`/`add-career-content`; triển khai `app-admin/dist` riêng tại `chapyvoca.io.vn/admin/` (0 byte vào `app-classroom`).
   - *Chi phí*: Trung bình, chia thành 4 change M độc lập. *Rủi ro*: Thấp (cùng mẫu kiến trúc đã kiểm chứng ở `zh_words` và `zh_careers`). *Tái sử dụng*: Cao (safe xlsx, audit log, `report.*`, `app-admin`).
2. **Option B — Chuyển 100% nội dung (12,5k từ, 6,5k câu) vào PostgreSQL, bỏ static packs**: Đơn giản hóa nguồn dữ liệu nhưng tăng tải DB/Render, vỡ offline-first và chậm lần tải đầu. *Rủi ro*: Cao.
3. **Option C — Subdomain `admin.chapyvoca.io.vn` (2 dự án Vercel riêng)**: Tách tuyệt đối nhưng cần cấu hình cookie cross-subdomain cho Better Auth + CORS/OAuth phức tạp hơn so với subpath `/admin/`.

## What Changes (chia 4 change M theo thứ tự)
1. **`deploy-admin-separate`**: Build & phục vụ `app-admin` tách biệt tại `https://chapyvoca.io.vn/admin/` (không chạm bundle `app-classroom`).
2. **`add-admin-hsk-cms`**: DB + API + bảng quản trị tối ưu nhẹ (lọc, phân trang 50 dòng, thêm/sửa/xóa, import/export `.xlsx` có xem trước) cho Từ vựng HSK 1–9, Ngữ pháp, Động từ ly hợp, Lượng từ.
3. **`add-zh-starter-module`**: Mục **Mở đầu** trước HSK 1 (Pinyin, thanh điệu, biến điệu, bộ thủ cơ bản, quy tắc nét viết) + quản lý & Excel trong Admin.
4. **`enrich-career-lessons`**: Bổ sung hội thoại A/B và thêm bài học chuyên ngành cho 12 nghề nghiệp (xóa trạng thái thiếu nội dung/hội thoại).

## Out of scope
- Không đổi stack (Fastify, PostgreSQL `api.*`/`report.*`, Better Auth).
- Không dùng AI tự sinh nghĩa/pinyin không kiểm chứng (giữ nguyên tắc `add-admin-zh-content`).
- Không gộp mã nguồn `app-admin` vào `app-classroom`.
