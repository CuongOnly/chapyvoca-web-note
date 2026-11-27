# Proposal: Chế độ mở khóa tuần tự 100% hoặc Mua gói mở full + Che mờ sau 2 hàng đầu

## Why
1. Các phần nội dung bị khóa (như HSK 6 Từ vựng thương mại, Từ vựng, Ngữ pháp, Mẫu câu) vẫn hiển thị dài danh sách từ xem trước bên dưới thay vì chỉ mở rõ **2 hàng đầu** và che mờ phần còn lại kèm lời mời mở khóa.
2. Cần thêm cấu hình mặc định mới `learning.unlockMode = "progressive_or_paid"` (đi cùng `learning.unlockPercent = 100`):
   - Học tuần tự 100% từng cấp (HSK 1 → HSK 2 → …; nếu chọn HSK 3 lúc đăng ký thì mở sẵn HSK 1–4, HSK 5 cần 100% HSK 4) và tuần tự 100% từng nhóm chủ đề Giao tiếp (chỉ mở Chào hỏi & Giao tiếp trước, xong 100% mở Đời sống & Sức khỏe…).
   - Nếu học viên không muốn cày 100% từng bài, có thể mua gói để mở full 100% toàn bộ bài học ngay lập tức (tự động khóa lại khi gói hết hạn theo `report.my_access` của SePay).
   - Chapy nói trêu hóm hỉnh và hiển thị nút mua gói tham khảo khi học viên bấm vào phần đang khóa.

## Options
1. **Option A (Chọn)**: Mở rộng `registry.ts` + `access-rules.ts` + dùng chung `<PreviewCurtain>` cho `DeckView`, `GrammarView`, `SentencesView` + khóa tuần tự trong `TopicPicker` + tái dùng 100% `useUnlocked()` & `report.my_access` (SePay đã tự xác minh API + tự hết hạn theo `now() < ends_at`).
2. **Option B**: Tạo bảng DB mới cho từng chủ đề đã mở. Dư thừa vì tiến độ SRS đã tính sẵn % từng cấp và từng nhóm chủ đề.

## Out of scope
- Không đổi luồng thanh toán SePay hay bảng giá gói (đã xác nhận `sepay-webhook` gọi API SePay xác minh và `report.my_access` tự đóng quyền đúng hạn).
