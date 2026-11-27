# add-learning-roadmap — Lộ trình học tối ưu (người mới → giỏi)

Size: **L** → tách 3 thay đổi M (dưới). Chờ chủ dự án duyệt.

## Why
Trang chủ có nhiều góc (Mở đầu, Từ vựng, Ngữ pháp, Ly hợp, Lượng từ, Mẫu câu, Luyện nói, Luyện dịch, Ôn tập, 8 trò chơi, Nghề nghiệp, Thương mại) nhưng người mới không biết **học gì trước, khi nào lên cấp**. "Bản đồ học tập" hiện chỉ là 6 liên kết tĩnh.

## Kho nội dung hiện có (manifest)
| Chặng | Từ vựng | Ngữ pháp | Mẫu câu | Ly hợp / Lượng từ | Luyện dịch |
|---|---|---|---|---|---|
| 0 Mở đầu | Pinyin 21+36+5 thanh, 50 bộ thủ, 7 quy tắc nét | – | – | – | – |
| HSK 1 | 500 | 48 | 500 | 23 / 9 | 496 |
| HSK 2 | 772 | 28 | 1000 | 47 / 15 | 1000 |
| HSK 3 | 972 | 81 | 1000 | 31 / 42 | 982 |
| HSK 4 | 1000 | 80 | 1000 | 41 / 50 | 1000 |
| HSK 5 | 1071 | 80 | 1500 | 62 / 25 | 1500 |
| HSK 6 | 1140 (+910 thương mại) | 80 | 1500 | 50 / 76 | 1500 |
| HSK 7–9 | 5636 | 122 | – | 60 / 35 | ví dụ |
Bổ trợ: Ôn tập SRS, 8 trò chơi (chọn từ yếu qua SRS), Nghề nghiệp (13 gói, 186 tình huống), Bài đọc (1), Lịch học, Thi đua, cổng cấp `learning.unlockPercent`.

## Lộ trình đề xuất
Mỗi cấp = **vòng tuần** cố định; mỗi ngày đúng MỘT nút "Bước tiếp theo" (UX-01):
1. Ôn tập đến hạn (luôn ưu tiên khi ≥ 10 thẻ đến hạn).
2. Từ vựng mới theo lô 20 từ → 1 ván trò chơi củng cố lô đó.
3. Ngữ pháp mở khi từ vựng cấp ≥ 30 %; Mẫu câu khi ≥ 50 %; Ly hợp/Lượng từ của cấp chèn sau ngữ pháp.
4. Luyện nói + Luyện dịch (con trỏ dễ → khó có sẵn) khi mẫu câu ≥ 30 %.
5. Mốc cấp: đạt `unlockPercent` (mặc định 70 %) → mở cấp kế; nhánh phụ Nghề nghiệp từ HSK 3, Thương mại ở HSK 6.
Chặng 0 bắt buộc với người chọn "mới bắt đầu"; người đã chọn cấp HSK lúc đăng ký vào thẳng cấp đó.

## Options
- **A. Tính ở máy học viên từ tiến độ có sẵn** (SRS, con trỏ luyện dịch, `levelPercent`): định nghĩa lộ trình là hằng Zod trong `schemas`, hàm thuần `nextRoadmapStep` trong `domain`. Chi phí M×3, rủi ro thấp, không đụng DB/tài khoản, offline được. ✅ **Chọn** — tái dùng `level-gate`, `corner-progress`, `reviewQueue`, `practice-progress`.
- B. Lộ trình cấu hình trong DB + trang quản trị: linh hoạt nhưng cần `api.*`, migration, admin UI — chi phí L, để sau.
- C. Bài kiểm tra xếp lớp + Chapy AI lập kế hoạch riêng: cá nhân hoá cao, cần ADR, tốn quota Gemini — ngoài phạm vi.

## Tách thay đổi
1. `add-roadmap-model` — `schemas` (định nghĩa chặng/bước) + `domain` (`nextRoadmapStep`, % mỗi bước) + test fast-check.
2. `add-roadmap-page` — `/lo-trinh` (chunk riêng, prerender, sitemap, i18n vi/en): thang 8 chặng, trạng thái khoá/mở/xong, ước tính thời gian.
3. `add-roadmap-home` — thay nội dung "Bản đồ học tập" bằng thẻ "Lộ trình của bạn": chặng hiện tại, 1 nút Bước tiếp theo, vòng %; giữ ngân sách shell (249/250 KB → thẻ nhỏ, phần nặng nạp lười).

## Out of scope
Bài kiểm tra xếp lớp, cấu hình lộ trình trong admin, đồng bộ lộ trình lên máy chủ (dùng tiến độ đã đồng bộ sẵn), nội dung mới, nhắc lịch/thông báo.

## Risks
Ngân sách shell JS sát trần; ngưỡng % là giả định — để hằng số dễ chỉnh, đo lại sau 2 tuần.
