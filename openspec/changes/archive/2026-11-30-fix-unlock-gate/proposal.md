# fix-unlock-gate — sửa cổng mở khoá "học hết 100% hoặc mua gói" (kiểm tra lại việc Gemini làm ở 2024b46, 7d20a3d)

Size: M (chỉ app-classroom; không đụng contracts, domain, DB).

## Lỗi tìm thấy
1. **Thương mại HSK 6 bị khoá vẫn hiện cả danh sách.** Góc chỉ có MỘT cấp (6) → không có cấp thấp hơn để lùi về; màn che chỉ xét khoá trả phí, không xét khoá tiến độ. Lỗi tương tự ở mọi góc khi cấp đang xem chưa mở (Luyện dịch, Trò chơi, Luyện nói, Từ vựng/Ngữ pháp/Mẫu câu).
2. **Chưa mở bán gói thì ai cũng bỏ qua khoá tiến độ.** `useHasPaidPlan` đọc `unlocked` của `/api/billing/access`, mà máy chủ trả `unlocked = true` cho mọi người khi chưa bán gói → cổng 100% bị tắt cho tất cả.
3. Nút "Mở khóa full 100%" vẫn hiện khi chưa mở bán gói → bấm vào trang mua không mua được.
4. Màn che đếm sai "còn N mục" (đếm bản xem trước 50 dòng thay vì tổng của cấp); hàng bị làm mờ vẫn bấm/Tab vào được.
5. Chủ đề Giao tiếp: nhóm đang chọn có thể là nhóm bị khoá (chọn trước đó / gói vừa hết hạn) → vẫn xem được; mặc định nên mở nhóm đang học dở, không phải luôn nhóm đầu.
6. Gói hết hạn khi đang mở trang → trình duyệt không hỏi lại máy chủ cho tới khi tải lại.

## Options
- **A. Sửa trong app-classroom: một hook `useLevelAccess` (open / paid / progress) dùng chung cho mọi góc** — chọn: nhỏ, tái dùng level-gate, pack-unlock; máy chủ vẫn quyết định nội dung trả phí.
- B. Chuyển khoá tiến độ lên máy chủ: chắc hơn nhưng cần tiến độ ở máy chủ cho khách — để sau.

## Out of scope
Đổi luật domain, SQL, SePay (đã kiểm: webhook đối chiếu API SePay, ghi một lần theo id, cộng khoảng gói theo tháng lịch VN, hết hạn đúng `now() < ends_at` ở mỗi yêu cầu).
