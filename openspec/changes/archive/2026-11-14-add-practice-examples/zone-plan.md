# add-practice-zone — Luyện tập (Ghi nhớ + Dịch), Cài đặt 4 tab, giọng đọc AI, chấm thanh điệu

Size: **L** → tách thành 4 thay đổi M, mỗi cái một nhánh, ship lần lượt.

## Why
Người học cần nơi luyện sâu từ vựng qua câu ví dụ (ghi nhớ) và phản xạ dịch Việt → Trung (gõ / ghép / nói), với cấu hình tập trung, lưu bền, đổi tức thì.

## Dữ liệu hiện có (đã đo)
- 12 567 từ, 22 420 câu ví dụ nằm dạng **chữ tự do** trong 74 khúc `vocab-*-dN.json` (8,7 MB); mỗi lần mở thẻ: tải khúc 500 từ → `rows.find` → `parseExamples` (regex).
- `pinyin-pro@3.29.5` + `checkSpeech` (LCS, đúng / sai thanh / thiếu) đã có (ADR-0016); TTS hiện = `speechSynthesis` của máy.

## Chia nhỏ (thứ tự ship)
1. **add-practice-examples** — tối ưu lấy câu ví dụ theo từ: lúc dựng gói (`zh-packs-lib.mjs`) tách sẵn ví dụ thành gói `practice-<deck>-<level>.json` dạng hàng gọn `[wordId, zh, pinyin, vi]` + chỉ mục `wordId → [đầu, cuối)`; runtime tra O(1), không regex, một tệp/cấp; tự đánh dấu vị trí từ mục tiêu trong câu. Đo thử: 8,76 → 6,36 MB (gzip 3,55 → 2,75 MB, −23 %), vì bỏ phần "cách dùng" và dấu đầu dòng.
2. **add-practice-settings** — `settings` store (Zod schema, IndexedDB preferences, sự kiện đổi → áp tức thì), Ngăn Cài đặt 4 tab mở từ mọi nơi, tự chọn tab theo màn hình đang ở, "Khôi phục mặc định". Tab 1 áp toàn hệ thống: chỉ Giản thể (chủ dự án 2026-11-14: không làm Phồn thể), chế độ pinyin, tô màu thanh, Hán Việt, mục tiêu ngày, giao diện.
3. **add-practice-memorize** — Ghi nhớ: thẻ từ + câu ví dụ (từ được tô), chạm từ để tra (dùng `Glossed`), bước khắc sâu (điền khuyết / nghe chọn / nhại), Quên / Mang máng / Nhớ kỹ → SRS `recordReview` sẵn có, hàng lặp câu sai N lần.
4. **add-practice-translate** — Dịch: Gõ (so từng ký tự), Ghép thẻ (cụm / từng chữ, xáo bằng Rng), Nói (`checkSpeech` + công tắc chấm thanh: xanh / cam "cần thanh X thay vì Y" / đỏ), thanh thời gian, nhãn "Câu lặp lại 1/2", bàn phím web tuỳ chọn.

## Options cho giọng đọc AI + nhận dạng
- **A. edge-tts (Python) như yêu cầu** — thêm runtime Python cạnh Node (trái ADR-0005), gọi dịch vụ **không chính thức** của Microsoft Edge (không có hợp đồng, có thể bị chặn bất cứ lúc nào, điều khoản không cho dùng thương mại). Rủi ro cao.
- **B. Azure Speech chính thức (cùng 6 giọng Neural) từ server Node + bộ nhớ đệm** ★ — cùng mã giọng `zh-CN-XiaoxiaoNeural`…, gói miễn phí 0,5 triệu ký tự/tháng, hợp pháp; endpoint `POST /api/learner/tts` (đăng nhập, giới hạn tần suất, độ dài ≤ 200 ký tự), cache theo `sha256(text+voice+rate)` trên đĩa/Postgres + Cache-Control để trình duyệt giữ; không có khoá → tự rơi về `speechSynthesis`. Cần ADR-0019 + khoá Azure do chủ dự án tạo.
- **C. Chỉ `speechSynthesis` của máy** — 0 đồng, nhưng giọng tuỳ máy, không có 6 giọng cố định.
- **Nhận dạng:** giữ Web Speech (ADR-0016). Gửi audio về Whisper/Faster-Whisper = lưu/giữ giọng nói học viên trên server (dữ liệu cá nhân) + máy GPU → **ngoài phạm vi**, chỉ chừa giao diện `Recognizer` để cắm sau (ADR riêng).

## Out of scope
Whisper server, Phồn thể (chủ dự án bỏ), đồng bộ cài đặt lên server (lưu cục bộ trước).

## Vòng 2 (chủ dự án hỏi Gemini / OpenAI / ElevenLabs / TTSMaker)
- Gemini TTS: điều khiển được giọng/cảm xúc ("nói vui vẻ") bằng lời nhắc, có tiếng Trung; khoá Gemini đã dùng cho Chapy (ADR-0018); trạng thái gói miễn phí đang thay đổi → cache bắt buộc. ★ đề xuất cho TTS.
- OpenAI gpt-4o-mini-tts: ~0,015 USD/phút, không miễn phí. ElevenLabs: miễn phí 10k credit/tháng nhưng CẤM thương mại. TTSMaker: API miễn phí chỉ phi thương mại, phải xin whitelist.
- Chấm phát âm "chính xác": STT → so chữ (cách hiện tại) bị máy tự sửa chữ đồng âm, không thể 100 %. Chính xác hơn: Azure Pronunciation Assessment (zh-CN, chấm từng chữ theo câu mẫu). Cần ADR + khoá Azure + gửi audio lên server (không lưu).

## Quyết định (chủ dự án 2026-11-14)
- Chỉ Giản thể; thứ tự 1 → 4.
- Giọng đọc: MIỄN PHÍ, không server, không thư viện mới — `speechSynthesis` chọn giọng theo tên: Edge có sẵn "Microsoft Xiaoxiao/Yunxi/Yunjian/Xiaoyi Online (Natural)" (zh-CN) và "HsiaoChen/YunJhe" (zh-TW); máy không có giọng đó → giọng cùng vùng + giới tính → giọng tiếng Trung bất kỳ. Cài đặt ghi rõ giọng nào thật sự có trên máy. Tốc độ 0.5–1.5 = `utterance.rate`. edge-tts/Gemini/Azure không dùng.
- Chấm phát âm: giữ Web Speech + `checkSpeech` (miễn phí, ADR-0016), thêm công tắc chấm thanh và màu xanh/cam/đỏ; nói rõ giới hạn nhận dạng.

## Phase log (zone)
- [x] plan · 2026-11-14 · L → 4 M changes (examples pack, settings, memorize, translate); TTS options A/B/C, waiting for owner approval
- [x] plan-r2 · 2026-11-14 · owner: Simplified only, order 1→4; TTS candidates re-evaluated (Gemini TTS recommended), pronunciation: Azure PA option
- [x] decide · 2026-11-14 · free browser voices by name (Edge Neural), fallback any zh voice; keep Web Speech scoring
