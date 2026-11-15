# add-dictionary-gaps — Tab quản trị "Từ còn thiếu" (1/3 của add-admin-zh-content, xem zone-plan.md)

Size: **M** (công cụ dựng + trang quản trị; dùng lại API ghi từ đã có — không đổi CSDL/server).

## What
- `pnpm content:zh-gaps` quét mọi mẫu câu + câu ví dụ: cụm từ theo pinyin người soạn (phraseTokens) và từng chữ chưa có trong từ điển tra từ, cùng mục đã có nhưng thiếu nghĩa/pinyin/Hán Việt/loại từ; tự điền pinyin (theo câu) + Hán Việt (suy từ Hán Việt của 12 567 từ, theo từng chữ); tần suất + một câu ví dụ. Ghi `app-admin/public/data/zh-gaps.json` (chỉ trang quản trị tải).
- Trang quản trị › Từ điển: mục "Từ còn thiếu" — lọc theo trường thiếu, tìm, phân trang; ẩn từ đã thêm; bấm một dòng → form điền sẵn → Lưu (api.admin_set_word đã có) → app học tra được.

## Options
- **A. Danh sách dựng lúc build, tệp tĩnh của trang quản trị** ★ — không tải server, không lộ cho người học, chạy lại khi nội dung đổi.
- B. Server tự quét gói mỗi lần mở — tốn CPU server, phải đưa pinyin-pro lên server.
- C. Ghi lại từ người học rê chuột mà không có (telemetry) — chỉ thấy từ đã có người chạm, cần bảng mới + quyền riêng tư.

## Out of scope
Excel (thay đổi 2), biên tập từ vựng/câu theo HSK (thay đổi 3), AI gợi ý nghĩa (chủ dự án: không).
