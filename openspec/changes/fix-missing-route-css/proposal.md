# Proposal: Sửa toàn bộ lỗi thiếu CSS ở các route & component nạp lười

## Why
Khi `ProfileForm` được nạp lười bên trong `LearnGate` (ở `/hoc`, `/on-tap`, `/luyen-dich`…), file `profile-form.tsx` chỉ nạp `account.css` mà thiếu `learn.css` (chứa `.ln-chip`, `.ln-toggle`), khiến toàn bộ nút chọn HSK/nghề/mục tiêu/phút và ô gạt hiển thị thành nút xám mặc định của trình duyệt. Kiểm tra đồ thị import CSS bắc cầu trên toàn bộ `app-classroom` phát hiện thêm 7 điểm thiếu import CSS tương tự (`learn-bits.tsx`, `lock-banner.tsx`, `gift-page.tsx`, `checkout-page.tsx`, `support-page.tsx`, `arcade-page.tsx`, `celebrate.ts`, `remote-page.tsx`) và thẻ `.lg-gate` bị Chapy lướt ván che nút "Bắt đầu học" ở mép dưới.

## Options
1. **Option A (Chọn)**: Nạp đúng file CSS tại các component/route nạp lười dùng class đó (Vite tự tách/khử trùng lặp theo chunk, không tăng shell JS), tăng `margin-block-end` cho `.lg-gate`. Chi phí rất thấp, không đổi ngân sách shell JS.
2. **Option B**: Gộp toàn bộ `learn.css`/`account.css`/`review.css` vào shell `main.tsx`. Tăng kích thước CSS tải lần đầu không cần thiết.

## Out of scope
- Không đổi thiết kế hay token màu; chỉ đảm bảo đúng stylesheet được nạp cùng chunk.
