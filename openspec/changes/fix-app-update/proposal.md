# fix-app-update — cập nhật xong là người dùng chạy ngay bản mới, bộ đệm sạch, không mất tiến độ

Size: M (app-classroom + 1 khoá preferences). Chủ dự án 2026-11-30: mỗi lần đưa bản mới phải tự xoá dữ liệu web.

## Nguyên nhân
- Service worker `registerType: "prompt"`: bản mới CHỜ tới khi bấm "Cập nhật" — nút chỉ có ở trang lớp học, người học ở trang công khai không bao giờ thấy → dùng bản cũ (JS cũ + gói bài học cũ trong Cache Storage) tới khi tự xoá dữ liệu.
- Gói bài học lưu đệm "zh-packs" (StaleWhileRevalidate, 30 ngày) và bản sao cài đặt / bản dịch / từ quản trị trong IndexedDB có thể cũ so với bản mới.

## Options
- **A. Tự áp bản mới trên trang công khai + dọn bộ đệm theo mã bản build** — chọn: không đụng tiến độ, trang lớp học vẫn để giáo viên bấm.
- B. `registerType: "autoUpdate"` (tải lại bất cứ lúc nào): có thể cắt ngang lúc đang học / đang dạy — loại.
- C. Xoá toàn bộ dữ liệu web mỗi bản mới: mất tiến độ người học chưa đồng bộ, mất đăng nhập — loại.

## What
- `app/pwa.ts`: có bản mới → trang công khai: vừa mở (≤ 10 s) áp ngay, không thì áp khi rời tab; trang lớp học/trình chiếu/điều khiển: chỉ hiện nút như cũ. Hỏi bản mới mỗi giờ + mỗi lần quay lại tab.
- `app/fresh-data.ts`: mã bản build (vite define `__APP_BUILD__` = commit Vercel / thời điểm build) khác lần trước → so manifest.json mới với bản trong Cache Storage; nội dung bài học đổi → xoá "zh-packs"; không đổi / mất mạng → giữ (offline). Bản sao cài đặt / bản dịch / từ quản trị không xoá (tự làm mới mỗi lần mở trang; xoá muộn có thể xoá nhầm bản mới — review hiệu năng). GIỮ tiến độ, XP, đăng nhập, cấp HSK, luyện dịch, đơn chờ.
- Review hiệu năng: chờ rời tab gắn một lần; hỏi bản mới khi quay lại tab tối đa 5 phút/lần.

## Out of scope
Xoá dữ liệu người học; đổi chiến lược precache.
