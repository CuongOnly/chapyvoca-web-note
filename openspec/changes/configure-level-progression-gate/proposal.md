# Proposal: Cấu hình cổng tiến độ HSK & bắt buộc chọn trình độ khi đăng ký

## Why
Hiện tại luật khóa tiến độ HSK 4+ (cần xong ≥ 70% HSK 3) chỉ có một ô số `learning.unlockPercent` và cố định mở sẵn HSK 1–3 cho mọi người. Học viên mới đăng nhập cũng không bị bắt buộc chọn trình độ HSK hiện tại trước khi vào học, và khi một cấp bị khóa tiến độ 70% thì giao diện chưa tách bạch rõ giữa **khóa tiến độ** (ẩn mua gói, chỉ nhắc học đủ 70%) và **khóa gói trả phí** (chỉ hiện sau khi đã mở được cấp đó).

## Scope (Size L)
1. **Cấu hình quản trị (`shared/schemas` + `app-admin`)**:
   - `learning.progressGateEnabled` (boolean, mặc định `true`) đi cùng `learning.unlockPercent` (0–100, mặc định `70`) — bật/tắt nhanh và chỉnh ngưỡng % hoàn thành cấp trước.
   - `learning.requireLevelOnSignup` (boolean, mặc định `true`) — bật/tắt yêu cầu bắt buộc điền trình độ HSK hiện tại khi đăng ký tài khoản mới.
2. **Bắt buộc chọn trình độ khi đăng ký (`app-classroom` `LearnGate` + `ProfileForm`)**:
   - Khi `learning.requireLevelOnSignup = true` và học viên đã đăng nhập nhưng chưa có hồ sơ (`profile === null`), vào trang học sẽ chuyển tới bước điền hồ sơ (`/ca-nhan`), không chọn sẵn mặc định `hskLevel` mà bắt buộc người dùng tự chọn trình độ hiện tại trước khi bấm bắt đầu.
3. **Mở khóa cấp theo trình độ đã chọn & ẩn mua gói khi chưa đủ tiến độ (`shared/domain` + `app-classroom`)**:
   - Hàm thuần `isLevelReachable` / `previousLevelOf` nhận thêm `startLevel` (trình độ hiện tại học viên chọn):
     - Nếu chọn trình độ `L` (ví dụ HSK 3): mở sẵn các cấp từ HSK 1 đến ngưỡng tương ứng (chờ xác nhận: tới `L` hay `L + 1`, ví dụ HSK 1–3 hoặc HSK 1–4); các cấp cao hơn khóa theo tiến độ ≥ `unlockPercent`% của cấp liền trước.
   - **Ẩn mua gói khi cấp đang bị khóa tiến độ**: khi bấm hoặc xem cấp chưa đạt ngưỡng `unlockPercent`%, **chỉ hiện** thông báo động viên *"Hãy cố gắng học hết {need}% để được mở khóa"* (ẩn `LockBanner` / nút mua gói); khi đã đạt đủ % và bước lên cấp đó (ví dụ lên HSK 4), lúc đó mới hiện lời mời mua gói mở khóa (nếu `billing.saleMode` đang mở bán).

## Options
1. **Option A (Chọn)**: Dùng `settings/registry.ts` (tự sinh giao diện trong `app-admin`), mở rộng hàm thuần `access-rules.ts` với `startLevel`, `LearnGate` chuyển hướng `/ca-nhan` khi thiếu hồ sơ (0 KB thêm vào shell JS, giữ shell ≤ 250 KB), `LevelChips`/`LockBanner` ẩn mua gói khi `!gate.reachable(level)`. Chi phí thấp, tái sử dụng 100% hạ tầng cài đặt & hồ sơ sẵn có, rủi ro thấp.
2. **Option B**: Thêm cột DB riêng + endpoint mới cho trình độ mở khóa. Chi phí cao (migration + API + client), trùng lặp với `learner_profile.hsk_level` đã có.
3. **Option C**: Giữ `LearnGate` vẽ luôn form chọn trình độ trong shell bundle. Rủi ro vỡ ngân sách shell JS (hiện 248.7 / 250 KB gzip).

## Out of scope
- Không đổi quyền kiểm tra gói phía server (`SEC-04`: server vẫn quyết định trả bản xem trước hay bản đầy đủ cho HSK 3+ khi đang mở bán).
- Không thay đổi cơ chế thanh toán VietQR hay bảng giá gói.

## Review 2026-11-21 (owner: "bỏ những thứ bất hợp lý")
- Bỏ `learning.progressGateEnabled`: trùng việc với `learning.unlockPercent = 0` (đã là "tắt"). Hai công tắc cho một việc dễ cấu hình sai; giờ chỉ còn một ô %.
- Học viên mới chưa có hồ sơ KHÔNG bị chuyển sang `/ca-nhan` nữa: cổng học hỏi trình độ ngay tại trang đang mở (form hồ sơ nạp lười), lưu xong nội dung bài hiện luôn — không mất trang định vào.
- Câu nhắc khoá tiến độ trở lại giọng Chapy (yêu cầu add-launch-access mục 5).
