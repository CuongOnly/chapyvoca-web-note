# add-lesson-pick-first — quay chọn người → hiện câu hỏi, bấm đáp án, pháo hoa khi đúng (size M)

## Why
Chủ dự án (2026-11-17, mục 4): ở vòng quay / đèn pha, quay xong phải hiện câu hỏi; trả lời đúng → pháo hoa, sai → báo sai; tách rõ "quay để chọn người" và "hiện câu hỏi"; câu hỏi và đáp án có thể nhiều dòng; mọi trò chơi có pháo hoa và có cài đặt bật/tắt.

## What changes
1. Tuỳ chọn lượt học (lưu trên máy, thẻ "Cách chơi" trong bảng thiết lập): **Quay chọn người → hiện câu hỏi** (mặc định) hoặc **Hỏi trước – gọi tên sau** (cách cũ); **Pháo hoa khi trả lời đúng** (mặc định bật).
2. Chế độ mới: game chọn xong người (vẫn do domain quyết định, rule 1) → lượt vào bước chấm → câu kế tiếp tự hiện toàn màn với các đáp án là NÚT (trắc nghiệm A–D, Đúng/Sai); thời gian chấm 90 s khi có câu hỏi (10 s khi chấm miệng).
3. Bấm đáp án → tự chấm: đúng = điểm đúng + "🎉 Chính xác!" + pháo hoa; sai = điểm tham gia (không bao giờ âm, rule 6) + "Sai rồi — xem đáp án đúng nhé!" + hiện đáp án + giải thích. Bấm lần hai không tính. Câu tự luận ngắn vẫn chấm bằng thanh chấm / bút trình chiếu.
4. Câu hỏi, đáp án, giải thích giữ xuống dòng (white-space: pre-line; dữ liệu đã cho phép \n).
5. Ngân sách JS: theo PERFORMANCE §3, shell (console + stage) ≤ 250 KB và mỗi game đo riêng — js-budget không cộng chunk game vào shell nữa (chủ dự án chọn 2026-11-17).

## Impact
- app-classroom features/lesson-run (model, question-card, view, lesson-options, options-view, answer-pick), routes/classroom (setup-panel, use-game, classroom.css), shared/domain turn-runner (judgeMs có thể là hàm), storage preferences ("lessonOptions"), 00-bootstrap/30-tools/web/js-budget.mjs.
