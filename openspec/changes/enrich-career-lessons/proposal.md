# Proposal: Bổ sung hội thoại chuyên ngành A/B cho đủ 12 nghề nghiệp (M4)

## Why
- Hiện tại trong 12 nghề nghiệp (31 bài học), chỉ có duy nhất 1 bài (`ban-hang/chao-don-khach`) có thẻ **Hội thoại A/B**; 11 nghề còn lại đều đang bị ẩn thẻ Hội thoại vì `dialogue: []`.
- Bổ sung hội thoại tình huống công việc thực tế (có chữ Hán, pinyin chuẩn dấu thanh, nghĩa tiếng Việt, tách vai A/B) cho đủ cả 12 nghề nghiệp giúp học viên luyện nghe, tra từ và luyện nói theo đúng bối cảnh ngành nghề.

## Options
1. **Option A (Chosen) — Lưu kho hội thoại biên soạn trong `00-bootstrap/30-tools/content/careers-dialogues.json` + áp vào các gói `public/packs/zh/careers/*.json`**: Dễ kiểm soát chất lượng, tái áp được sau mỗi lần chạy `pnpm content:zh-careers`, giữ nguyên toàn bộ ~640 từ vựng và ~13,8k mẫu câu hiện có, qua kiểm Zod `careerDocSchema`.
2. **Option B — Sinh hội thoại tự động bằng AI lúc runtime**: Tốn chi phí API, mất khả năng học offline và có rủi ro sai pinyin/nghĩa.

## What Changes
- Thêm `00-bootstrap/30-tools/content/careers-dialogues.json` chứa hội thoại A/B (6 lượt/bài) cho 11 nghề chưa có hội thoại (`cong-nghe`, `du-lich`, `giao-duc`, `ke-toan`, `nha-hang-khach-san`, `phien-dich`, `san-xuat`, `thuong-mai-dien-tu`, `van-phong`, `xuat-nhap-khau`, `y-te`), nâng độ phủ hội thoại lên **12/12 nghề nghiệp**.
- Hội thoại được gắn ngay trong bước dựng `pnpm content:zh-careers` (`attachDialogues` trong `zh-careers-lib.mjs`), nên dựng lại từ ĐSDS không làm mất hội thoại; không còn script áp riêng.
- Bổ sung kiểm tra trong `06-testing/60-repo-gates/zh-careers.test.ts` xác nhận **cả 12/12 nghề đều có ít nhất 1 bài có hội thoại A/B**.

## Out of scope
- Không xoá hay ghi đè từ vựng/mẫu câu từ `ĐSDS.xlsx` và `Workbook2_HSK2-4_updated.xlsx`.
