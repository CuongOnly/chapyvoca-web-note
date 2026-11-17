# add-drive-backup — sao lưu ảnh câu hỏi lên Google Drive (size S)

## Why
Chủ dự án 2026-11-17 chọn "Sao lưu Drive ở bảng thiết lập": ảnh vẫn lưu trên máy (dạy không cần mạng), giáo viên bấm nút để chép bản gốc lên Drive của mình.

## What changes
1. Thẻ "Sao lưu ảnh lên Google Drive" ở bảng thiết lập lớp học; ẩn khi chưa có `VITE_PUBLIC_GOOGLE_CLIENT_ID`; khoá khi đang chiếu / đang chơi.
2. Chỉ khi bấm: nạp Google Identity Services, xin quyền `drive.file`, tìm/tạo thư mục ChapyVoca, tải lên từng ảnh chưa có (byte gốc; multipart ≤ 5 MB, resumable khi lớn hơn), đánh dấu `appProperties.assetId`.
3. CSP: `script-src` thêm đúng `https://accounts.google.com/gsi/client`, `connect-src` thêm `https://www.googleapis.com`, `frame-src https://accounts.google.com`. `vite.config` đọc `VITE_PUBLIC_GOOGLE_CLIENT_ID` (biến build hoặc `.env` gốc) và CHỈ đưa vào bản build khi đúng dạng `*.apps.googleusercontent.com` (API key hay giá trị khác không bao giờ lọt vào bundle).
4. ADR-0020 §5 ghi ngoại lệ có kiểm soát của rule 5.
