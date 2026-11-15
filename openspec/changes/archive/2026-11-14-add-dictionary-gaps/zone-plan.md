# add-admin-zh-content — Từ điển còn thiếu + biên tập từ vựng/câu theo HSK (nhập/xuất Excel, đồng bộ về app học)

Size: **L** → 3 thay đổi M, mỗi cái một nhánh. Chủ dự án yêu cầu 2026-11-14 (hai tin nhắn liên tiếp).

## Why
- Tra từ khi rê chuột/chạm thiếu dữ liệu: đo trên 28 920 câu (mẫu câu + câu ví dụ), từ điển chỉ phủ **71 %** chữ Hán; **22 193** đoạn chưa có mục (cả chữ rất thường gặp: 有, 要, 为, 时…). Từ điển hiện chỉ lấy từ các bộ từ vựng.
- Quản trị cần thêm/sửa/bổ sung từ vựng và câu giao tiếp theo cấp HSK, nhập tay hoặc Excel, và app học nhận ngay.

## Chia nhỏ
1. **add-dictionary-gaps** — tab quản trị "Từ còn thiếu":
   - Danh sách dựng lúc build từ mọi câu: cụm từ theo pinyin người soạn đã cách (练习, 听力…, đã dùng cho thẻ ghép) + từng chữ chưa có; xếp theo tần suất, kèm câu ví dụ.
   - Tự điền sẵn: **pinyin** (pinyin đã soạn / pinyin-pro theo ngữ cảnh), **Hán Việt** (bảng Unihan kVietnamese — dữ liệu Unicode, không phải thư viện), loại từ để trống.
   - **Nghĩa tiếng Việt**: không có nguồn mở đáng tin → tuỳ chọn "Gợi ý bằng AI" (Gemini đã có, ADR-0018), mỗi gợi ý ghi rõ "AI gợi ý — cần duyệt", chỉ lưu khi quản trị bấm Lưu.
   - Lọc theo trường còn thiếu; sửa tại chỗ → lưu vào `app.zh_words` (đã có, app học đã nhận qua /api/public/zh-words).
2. **add-dictionary-excel** — Xuất/Nhập Excel cho từ điển (dùng lại khuôn nhập bản dịch: ExcelJS trên server, xem trước mới/đổi/giữ/từ chối → áp dụng).
3. **add-content-editor** — Biên tập từ vựng & câu giao tiếp theo bộ + cấp HSK:
   - Gói tĩnh giữ làm nền (nhanh, dùng được offline); sửa của quản trị là **lớp bổ sung** trong CSDL (`app.zh_content_edits`: thêm mới / sửa trường / ẩn) qua `api.*` (ADR-0006).
   - App học tải phần bổ sung (một endpoint công khai, có phiên bản) và gộp lên gói khi nạp; lưu bản sao IndexedDB để dùng offline (như từ của quản trị hiện nay).
   - Trang quản trị: chọn bộ + cấp → bảng tìm/sửa/thêm/ẩn; Xuất Excel (nền + bổ sung) và Nhập Excel (xem trước → áp dụng).

## Options (cho phần 3)
- **A. Lớp bổ sung trên gói tĩnh** ★ — ít rủi ro, offline vẫn chạy, không phải chuyển 20 000 dòng vào CSDL; đổi lớn nhiều quá thì quản trị chạy lại `pnpm content:zh` để "đóng gói" vào nền.
- B. Chuyển toàn bộ nội dung vào PostgreSQL, app học đọc qua API — linh hoạt nhất nhưng mất offline-first (ADR-0015), tải nặng server, việc lớn.
- C. Quản trị sửa Excel rồi chạy lệnh dựng gói + deploy — rẻ nhưng không "đồng bộ ngay".

## Out of scope
Dịch máy tự động không duyệt; sửa ngữ pháp/bài đọc (sau); đồng bộ hai chiều với SyncLearn.

## Quyết định (chủ dự án 2026-11-14)
- KHÔNG dùng AI gợi ý nghĩa: tự điền pinyin + Hán Việt (miễn phí); nghĩa/loại từ do quản trị nhập tay hoặc Excel.
- Hán Việt lấy từ chính dữ liệu dự án (Hán Việt của 12 567 từ, tách theo từng chữ) — không cần tải Unihan.
- Biên tập nội dung: trang quản trị HIỂN THỊ dữ liệu hiện có (gói) để sửa/bổ sung ngay tại đó → phương án A (lớp bổ sung trong CSDL, app học gộp lên gói).
- Thứ tự 1 → 2 → 3.
