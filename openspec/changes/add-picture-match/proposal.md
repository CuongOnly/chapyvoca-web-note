# add-picture-match — soạn câu hỏi thủ công có ảnh + trò Ghép ảnh – từ + pháo hoa cho mọi trò (size L)

## Why
Chủ dự án 2026-11-17 (mục 2, 3): ngoài nhập Excel, giáo viên cần soạn câu hỏi thủ công và tải ảnh (hiển thị đúng độ phân giải gốc, miễn phí); thêm trò chơi tải ảnh + chữ bất kỳ (ví dụ 4 ảnh hành động + 4 từ tiếng Anh, kéo từ vào dưới đúng ảnh, đúng → pháo hoa); mọi trò có pháo hoa và cài đặt bật/tắt. Lưu ảnh: chủ dự án chọn Google Drive — chờ OAuth Client ID, trước mắt lưu trên máy (ADR-0020 §5).

## What changes
1. Hợp đồng game v2 (ADR-0020): `GameContext.assets` (URL ảnh host nạp sẵn) + `settings.confetti`.
2. Kho ảnh trên máy (IndexedDB `assets`, nguyên tệp gốc, PNG/JPEG/WebP/GIF ≤ 10 MB).
3. "✏️ Soạn câu hỏi" trong thẻ Câu hỏi: trắc nghiệm nhiều dòng, Đúng/Sai, Ghép ảnh – từ (2–4 cặp ảnh + mô tả + từ).
4. Trò mới **Ghép ảnh – từ** (`picture-match`): kéo-thả (chuột/cảm ứng) hoặc chạm từ → chạm ảnh; đúng = từ nằm dưới ảnh + pháo nhỏ; sai = lắc + "thử ảnh khác"; xong bàn = tổ +10 + pháo lớn.
5. Host: `.cp-game-root` lấp vùng chiếu (sửa lỗi game không bám chiều cao).

## Impact
contracts, storage (assets), app-classroom (host asset-loader, question-bank editor, registry, CSP blob:), games/picture-match (mới) + 3 game cũ đọc settings.confetti, 06-testing (conformance + e2e).
