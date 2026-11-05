## Why
Vùng game của `/lop-hoc` cần một "ổ cắm" chung: nạp game lười (mỗi game một chunk), dựng `GameContext` ở MỘT nơi, gắn/huỷ game
an toàn (không rò rỉ), và nối quyết định của domain (chọn học sinh, cộng điểm) vào nhật ký sự kiện trước khi game diễn hoạt.

## What Changes
- `host/registry.ts`: danh sách game (id, khóa tiêu đề, biểu tượng, `load()` import động).
- `host/context-factory.ts`: dựng `GameContext` từ domain (selection, checkAward, event log), engine-kit (scope, quality, localizer), theme; AudioPort im lặng cho tới engine-audio.
- `host/game-host.ts`: `mountGame()` kiểm tra contractVersion, gắn game vào container, `destroy()` giải phóng tất cả (rule 4); lỗi game → màn "Bỏ qua / Về menu".
- Trang lớp học: chọn game trong bảng thiết lập → game hiện ở vùng game (và khi Trình chiếu).

## Options
1. **Host thuần TS + hook React mỏng (chọn)** — game là module mệnh lệnh (rule 2), React chỉ giữ container.
2. Game là component React — vi phạm rule 2 (không state React trong vòng animation).
3. Iframe mỗi game — cô lập mạnh nhưng nặng, khó trình chiếu toàn màn hình và chia sẻ font/theme.

## Out of scope
Danh sách lớp thật (→ storage-local), game cụ thể (→ game-magic-wheel), âm thanh (→ engine-audio), câu hỏi (→ content-import).

## Impact
- app-classroom (host/*, routes/classroom). Size: M. Standards: rule 1, 2, 4, SEC-03, CC-12.
