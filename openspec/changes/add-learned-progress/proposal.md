# add-learned-progress — "đã học" ở bất kỳ đâu, thanh tiến độ %, lọc chưa học (size M)

## Why
Chủ dự án 2026-11-17: những từ trả lời đúng ở bất kỳ đâu đều tính là đã học và cộng thành tích; hiện danh sách đã học / chưa học của từng người; thanh tiến độ + % ở mọi góc (từ vựng, ngữ pháp, thương mại, ly hợp, lượng từ, mẫu câu).

## What changes
1. Domain: `SrsProgress.correct` (số lần đúng) + `isLearned` = đúng ≥ 1 lần (dữ liệu cũ: đang học/đã thuộc = đã đúng). Tổng có thêm `learned`.
2. Một đường ghi `app/answers.recordAnswer` cho thẻ ôn, trò chơi, luyện dịch (mẫu câu; câu ví dụ đúng → các từ HSK cùng cấp có trong câu, từ dài trước), luyện nói / phát âm (chỉ ghi khi nói đạt).
3. Giao diện: `ProgressMeter` (X/Y · %, mốc 25/50/75, màu theo mức, <10 % hiện 1 chữ số thập phân), thanh theo góc + theo cấp, lọc Tất cả / Chưa học / Đã học / Cần ôn, "Học các mục chưa học", bảng "Thành tích học tập" ở trang cá nhân; tự cập nhật khi vừa trả lời.
