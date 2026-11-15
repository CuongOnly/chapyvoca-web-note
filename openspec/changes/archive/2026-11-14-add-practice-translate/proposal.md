# add-practice-translate — Luyện dịch Việt → Trung (Gõ / Ghép / Nói), thay đổi 4/4 của khu Luyện tập (chủ dự án ưu tiên làm trước, 2026-11-14)

Size: **M** (app-classroom + 1 khoá preferences trong storage; không chạm contracts/domain/server).

## Why
Chủ dự án chưa thấy tính năng dịch: cần dịch theo mẫu từ tiếng Việt sang tiếng Trung, có pinyin, có loa đọc lại, hiển thị như mô tả (zone-plan.md của add-practice-examples, PHẦN 3 §2, TAB 4).

## Options
- **A. Trang riêng `/luyen-dich` (lazy, chunk zone), bộ chữ riêng của trang, cài đặt dịch lưu IndexedDB** ★ — không đụng ngân sách shell (249,9/250): shell chỉ thêm route + 1 mục menu; ngăn Cài đặt 4 tab (thay đổi 2) sau này đọc cùng kho cài đặt.
- B. Làm ngăn Cài đặt 4 tab trước rồi mới làm Dịch — đúng thứ tự cũ nhưng chủ dự án chưa thấy gì; phải tách i18n khỏi shell trước.
- C. Ghép vào trang Ôn tập — trang đó đã đầy, trộn hai luồng khác nhau.

## What changes
- `/luyen-dich`: nguồn câu (Mẫu câu giao tiếp theo cấp / Câu ví dụ theo từ vựng — gói `-eN`), cấp HSK, 10 câu/phiên (xáo bằng Rng).
- Mỗi câu: đề tiếng Việt → trả lời bằng **Gõ** (so từng chữ: đúng xanh / sai đỏ + chữ đúng), **Ghép** (thẻ cụm từ hoặc từng chữ, đọc khi chạm nếu bật), **Nói** (mic → chấm từng chữ; bật "chấm thanh": xanh / cam "cần thanh X thay vì Y" / đỏ; tắt: chỉ so âm). Sau khi trả lời: chữ Hán + pinyin + 🔊 đọc lại.
- Thanh thời gian (Tắt/10/15/20 s), hết giờ: hiện đáp án + đưa vào hàng lặp lại, hoặc chỉ cảnh báo chậm. Câu sai lặp lại N lần (1/2/3) với nhãn "Câu lặp lại · lần 1/2".
- Cài đặt dịch (TAB 4 + số lần lặp) trong một ngăn trên trang, lưu bền (preferences "practiceSettings", Zod), đổi là áp ngay, không mất câu đang làm.
- Bàn phím web tuỳ chọn: bảng chữ gồm chữ của câu + chữ gây nhiễu.
- XP chỉ cộng (đúng +5, nói đúng +3).

## Out of scope
Ngăn Cài đặt 4 tab toàn hệ thống, chọn giọng theo tên, tô màu thanh điệu toàn hệ thống (thay đổi 2); phần Ghi nhớ (thay đổi 3).
