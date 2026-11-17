# add-delight-effects — con trỏ sinh động, pháo chúc mừng, linh vật Chapy chạy quanh trang (size L)

## Why
Chủ dự án (2026-11-15) gửi mẫu Magic UI (Pointer, SmoothCursor, Confetti side cannons, ConfettiButton) + yêu cầu Chapy (capybara) chạy quanh website: chạm 1 → hội thoại, 2 → cáu, 3 → khóc, 4 → nghỉ; 60 s không tương tác → về tổ nằm nghỉ. "Cho phép thư viện bất kỳ nhưng không được làm chậm web".

## Options
- A. Cài Magic UI qua shadcn — cần Tailwind + shadcn + `motion` + `canvas-confetti` (~45 KB+ gzip, đổi stack CSS) trong khi JS khung chính đang 249,6/250 KB. ✗
- **B. Làm lại đúng các hiệu ứng đó bằng thứ đã có** — chọn ✓: GSAP (đã có) cho con trỏ mượt + Chapy chạy; `engine-kit/fx/confetti` (đã có, tự tắt ở máy yếu) cho pháo; ảnh Chapy chính chủ (`public/brand/chapy-*.webp`, ADR-0012) + biểu cảm vẽ bằng SVG/CSS (không lấy ảnh capybara trên mạng — bản quyền). Mọi thứ nạp lười sau khi trang rảnh, ngoài khung chính.
- C. Lottie cho Chapy — đẹp nhất nhưng cần thiết kế file .lottie + trình phát (~20 KB); để sau nếu B chưa đủ.

## What changes
1. **Pointer** (thẻ học tập): trên máy có chuột, rê vào thẻ học → con trỏ biến thành chấm tròn màu thương hiệu + vòng mờ; rời thẻ trở lại bình thường.
2. **SmoothCursor**: chấm theo chuột có độ trễ mượt (gsap.quickTo) khi cuộn/di chuột; chỉ máy có chuột; tắt khi giảm chuyển động / chế độ yên tĩnh; con trỏ hệ thống vẫn còn (không giấu — trợ năng).
3. **Pháo chúc mừng**: hai bên màn hình bắn pháo 3 giây khi học xong một cấp HSK (mọi từ của cấp đã "nhớ" trong thẻ ghi nhớ/trò chơi), chỉ một lần mỗi cấp; pháo nhỏ khi xong một ván trò chơi. Trò chơi tiếp tục lấy từ yếu/mới trước để mỗi ván khác nhau cho tới khi đủ cả cấp; trang Trò chơi gợi ý trò khác lần trước.
4. **Chapy chạy quanh trang**: nạp sau khi trang rảnh; đi dọc mép dưới màn hình (transform, không đổi layout); chạm 1 → bong bóng lời chào/mẹo học; 2 → cáu; 3 → khóc; 4 → về tổ ngủ; 60 s không chạm → tự về tổ; nút ẩn Chapy (nhớ lựa chọn); ẩn khi giảm chuyển động (chỉ hiện tĩnh ở tổ), khi tab ẩn thì dừng rAF.
5. **Ngân sách**: mỗi hiệu ứng là chunk lười riêng ≤ 8 KB gzip; khung chính không tăng; perf review + ảnh chụp 1280/390.

## Out of scope
Âm thanh cho Chapy, Lottie, hiệu ứng trong Lớp học/Trình chiếu (giữ nguyên).
