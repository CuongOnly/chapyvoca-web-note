# add-practice-examples — gói câu ví dụ đã tách sẵn theo từ (thay đổi 1/4 của add-practice-zone)

Size: **M** (content + schemas + công cụ dựng gói; không chạm contracts/domain/tài khoản).

## Why
Phần Luyện tập (Ghi nhớ/Dịch) cần lấy hàng trăm câu ví dụ theo từ ngay lập tức. Hiện mỗi lần cần ví dụ: tải khúc chi tiết 500 từ (kèm "cách dùng" không cần) → `rows.find` O(n) → `parseExamples` (regex) mỗi lần render. 12 567 từ / 22 420 ví dụ / 8,76 MB.

## Options
- **A. Gói ví dụ tách sẵn lúc dựng `vocab-<deck>-<level>-eN.json`** ★ — hàng gọn `[wordId, zh, pinyin, vi, hit]` (hit = vị trí từ mục tiêu trong câu, −1 nếu không có nguyên dạng), cùng khúc 500 từ như gói chi tiết; runtime: Map theo id dựng MỘT lần mỗi tệp → O(1), không regex. Dùng lại `parseExamples` (Node 24 nhập thẳng `text.ts`) nên không có hai bộ tách. gzip −23 %.
- B. Ghi nhớ kết quả `parseExamples` ở runtime (memo theo id) — không đổi gói, nhưng vẫn tải "cách dùng" và vẫn phân tích lúc chạy; lần đầu vẫn chậm.
- C. Một tệp ví dụ cho cả cấp — ít yêu cầu mạng hơn nhưng tệp cấp 7-9 ~2 MB, tải cả khi chỉ cần 1 từ.

Chọn **A**: nhanh nhất lúc chạy, nhỏ hơn, cùng ranh giới khúc nên tiến độ/tải trước giữ nguyên.

## What changes
- Schema `zhVocabExamplesSchema` + kind "vocab-examples" trong manifest.
- Công cụ dựng gói sinh gói `-eN` (và lệnh dựng lại từ gói `-dN` hiện có, không cần bản xuất gốc).
- `ZhPacks.examples(v)` và `ZhPacks.examplesPart(deck, level, part)` (Map theo id, cache).
- Thẻ từ, ôn tập, bảng trang chủ đọc ví dụ từ gói mới (bỏ regex lúc chạy cho từ vựng; ngữ pháp giữ nguyên).

## Out of scope
Giao diện Luyện tập (thay đổi 3, 4), cài đặt (thay đổi 2), sửa nội dung ví dụ.
