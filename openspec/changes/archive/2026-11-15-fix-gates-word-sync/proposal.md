# fix-gates-word-sync — sửa cổng kiểm tra hỏng + tải danh sách từ có phiên bản (size M)

## Why
Rà toàn bộ (2026-11-15): `pnpm media:check` sập (ENOENT) khi chưa có media; `docs:check` báo mục lục cũ;
danh sách từ admin (tới 30 000 từ ≈ 2 MB) bị tải lại, kiểm Zod và sắp xếp lại ở MỖI lần mở trang / mỗi yêu cầu.

## Options
- A. Endpoint "version" riêng + client so phiên bản — thêm 1 endpoint, 2 lượt gọi. 
- **B. ETag + `Cache-Control: no-cache` (HTTP chuẩn)** — chọn: trình duyệt tự gửi If-None-Match, không đổi → 304 rỗng; không code client mới; ETag tính một lần cho mỗi bản đệm. ✓
- C. Client chỉ tải lại sau N giờ — rẻ nhưng admin sửa xong học viên thấy chậm. ✗

## What changes
- Hợp đồng thêm cờ `revalidate` (chỉ GET công khai); server: ETag sha256 nhớ theo bản đệm, 304 khi trùng; header no-store không ghi đè route đã đặt cache-control.
- get-zh-words đệm sẵn phản hồi đã sắp xếp + kiểm (không sort/parse 30k dòng mỗi yêu cầu).
- Lớp học: tải mạng trước, chỉ đọc bản sao IndexedDB khi lỗi/offline.
- media:check: chưa có media → "0 KB, 0 problem(s)"; có tệp media mà thiếu manifest → lỗi.

## Out of scope
Paywall (add-paywall, chờ duyệt), lớp chỉnh sửa nội dung HSK (add-content-editor).
