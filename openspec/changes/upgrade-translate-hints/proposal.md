# upgrade-translate-hints — Luyện dịch: thời gian từ 45 s, gợi ý cụm từ (có pinyin) khi gõ chậm, chữ sai hiện đỏ

Size: M (schemas practice-settings + app-classroom practice). Chủ dự án 2026-11-30.

## What
- Thời gian mỗi câu: Tắt / 45 / 60 / 90 s (bỏ 10, 15, 20, 30); cài đặt cũ tự về 45 s.
- Chế độ GÕ: chưa gõ đúng thêm chữ nào sau thời gian chờ → chữ gõ sai hiện ĐỎ (gạch sóng + ✗), cụm từ kế tiếp hiện MỜ (chữ Hán, pinyin dòng dưới); vẫn chậm → thêm một cụm mỗi lần chờ; gõ đúng thêm → ẩn, đếm lại.
- Thời gian chờ theo số chữ Hán của đáp án: ≤ 8 chữ → 7 s (mặc định); dài hơn bớt 0,25 s/chữ, tối thiểu 4 s (câu ngắn không quá lâu, câu dài gợi ý dày hơn). Đếm từ lần cuối gõ ĐÚNG thêm (gõ sai không chặn gợi ý).
- Cụm từ theo pinyin đã soạn (alignPinyin + phraseTokens, như thẻ ghép); không căn được → từng chữ + pinyin tự động.

## Options
- **A. Gợi ý theo cụm từ + thời gian chờ theo độ dài** — chọn.
- B. Gợi ý từng chữ: dễ đoán hết câu, ít giá trị học — loại.
- C. Thời gian chờ cố định 7 s: câu 20+ chữ quá chậm — loại.

## Out of scope
Gợi ý cho chế độ ghép thẻ / nói.
