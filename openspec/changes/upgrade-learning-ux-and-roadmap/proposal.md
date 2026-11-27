# Proposal: Nâng cấp UX Góc học tập, thứ tự Header, đánh giá sau bài học & Lộ trình HSK / Giao tiếp

## Scope (Size L — chia 2 chặng M)

### Chặng 1: Header + Góc học tập cân đối + Đánh giá bắt buộc sau mỗi bài học
1. **Thứ tự Header (`site-nav.ts`)**: `Trang chủ` → `Góc học tập` → `Luyện dịch` → `Khu trò chơi` → `Ôn tập` → `Thi đua`.
2. **Cân đối giao diện Góc học tập (`learn.css`, `learn-page.tsx`, `topic-picker.tsx`)**:
   - Mọi thẻ `.ln-corner` trên cùng hàng bằng chiều cao nhau 100%, thanh tiến độ hoặc nhãn hành động *"Học ngay →"* neo đều đáy thẻ; thẻ nhóm chủ đề `.tp-card` cân đối 2–4 cột trên mọi kích thước màn hình.
3. **Tối ưu luồng bài học dễ hiểu**:
   - Thanh hướng dẫn 1 dòng + nút bước tiếp theo rõ ràng khi hoàn thành một bài/chủ đề.
4. **Đánh giá bắt buộc sau mỗi bài học (`rating-ask.tsx`, `rating-dialog.tsx`)**:
   - Khi hoàn thành bài học (chủ đề mẫu câu, phiên ôn tập, phiên luyện dịch, bài nghề nghiệp, ván trò chơi), mở `RatingDialog` chế độ `required` (ẩn nút ✕ / bỏ qua / Esc; chọn sao & bấm Gửi để tiếp tục học). Vẫn tôn trọng công tắc `learning.ratingPrompt` của quản trị.

### Chặng 2: Lộ trình học riêng (HSK & Giao tiếp)
5. **Trang `/lo-trinh` (chunk nạp lười riêng, 0 KB vào shell JS)**:
   - **Tab 1 — Lộ trình HSK**: Mở đầu → HSK 1 → … → HSK 7–9, tính % thật từ tiến độ SRS, mỗi chặng có thứ tự bước (Từ vựng → Ngữ pháp → Mẫu câu → Luyện dịch → Ôn tập) + 1 nút "Bước tiếp theo".
   - **Tab 2 — Lộ trình Giao tiếp**: 5 chặng thực chiến (Phát âm/Pinyin → Đời sống → Phản xạ dịch/nói → 12 Ngành nghề → Thương mại), mỗi chặng có nút vào học trực tiếp.

## Options
1. **Option A (Chọn)**: Triển khai theo 2 chặng tuần tự (Chặng 1 trước, Chặng 2 ngay sau), lộ trình tính hoàn toàn ở client từ tiến độ SRS/manifest sẵn có, nạp lười vào chunk riêng để giữ shell JS ≤ 250 KB.
2. **Option B**: Lưu lộ trình trên DB + admin editor. Chi phí rất lớn (migration + API + admin UI), chưa cần thiết khi nội dung đã nằm trong manifest.

## Out of scope
- Không thêm thư viện runtime mới; không thay đổi quyền paywall phía server.
