# add-dictionary-excel — Xuất/Nhập Excel cho từ điển tiếng Trung (2/3 của add-admin-zh-content)

Size: **M** (schemas + server + 1 hàm SQL + admin; dùng lại khuôn nhập bản dịch ADR-0013 §4).

## What
- **Xuất**: `POST /api/admin/words/export` nhận danh sách dòng (≤ 5000) → .xlsx cột: zh | pinyin | meaning | word_type | han_viet (+ notes). Trang quản trị: "Xuất từ đã thêm" và "Xuất danh sách còn thiếu (bộ lọc hiện tại)" để điền nghĩa trong Excel.
- **Nhập**: xem trước (`import-words-preview`: đọc tệp có giới hạn — kích thước, zip bomb, công thức — kiểm từng dòng bằng zhWordSchema, so với từ đã có → mới / đổi / giữ nguyên / từ chối + lý do) → áp dụng (`import-words-apply`: kiểm lại ở server, `api.apply_word_import` một giao dịch ≤ 5000 dòng + nhật ký).
- Bộ đọc .xlsx an toàn tách thành `core/excel/read-sheet.ts` dùng chung cho bản dịch và từ điển (không lặp code).
- Trần danh sách từ của quản trị 5000 → 30 000 (danh sách còn thiếu ~22 900 mục).

## Options
- **A. Dùng lại khuôn nhập bản dịch (preview → apply, ExcelJS ở server)** ★ — đã qua review bảo mật, ít rủi ro.
- B. Đọc Excel ở trình duyệt (thêm thư viện vào admin) — thêm phụ thuộc runtime (cần ADR), tệp độc hại chạy ở máy quản trị.
- C. CSV thay Excel — đơn giản nhưng quản trị yêu cầu Excel, dễ lỗi mã hoá chữ Hán.

## Out of scope
Đồng bộ có phiên bản (chỉ tải khi đổi) cho danh sách từ → làm cùng add-content-editor.
