# PERFORMANCE — Hiệu năng animation trên thiết bị lớp học

> Rủi ro lớn nhất của dự án là animation nặng chạy trên bảng tương tác cũ. Tài liệu này biến "mượt" thành **số đo** và **bài test**.
> Mọi con số dưới đây là **mục tiêu khởi điểm**; chốt lại sau Giai đoạn 0 (khảo sát thiết bị thật).

## 1. Giai đoạn 0 — đo trước khi thiết kế (bắt buộc)

1. Khảo sát 5–10 lớp/trường mục tiêu: hệ điều hành bảng tương tác, trình duyệt + phiên bản, RAM, độ phân giải (nhiều bảng là 4K), có Wi-Fi ổn định không.
2. Viết 1 **spike** (1–2 ngày): 60 sprite + 200 hạt + 1 Lottie + 1 vòng quay trên thiết bị yếu nhất tìm được. Ghi FPS, RAM, nhiệt độ sau 20 phút.
3. Chọn thiết bị yếu nhất còn phải hỗ trợ → đó là **chuẩn `low`**. Mọi ngân sách bên dưới hiệu chỉnh theo máy này.

Không chọn Lottie hay Rive, GSAP hay thư viện khác **theo lời quảng cáo** — các hãng đưa số đo trái ngược nhau. Chỉ tin số đo trên máy của bạn.

## 2. Ba mức chất lượng (QualityTier)

| Tier | Thiết bị điển hình | Hiển thị |
|---|---|---|
| `high` | Máy tính giáo viên đời mới, GPU rời/iGPU tốt | Hạt đầy đủ, hiệu ứng nhiều lớp, độ phân giải nội bộ tối đa 1920×1080 |
| `medium` | Bảng tương tác trung bình, laptop cũ | Hạt giảm ~50%, tắt filter mờ/bóng động, Lottie giới hạn số lớp |
| `low` | Máy yếu nhất cần hỗ trợ | Ít hạt, sprite đơn giản, ảnh tĩnh thay animation phụ, độ phân giải nội bộ ≤ 1280×720 |

**Quality Governor** (`engine-kit`):
- Khởi tạo bằng thăm dò: `navigator.hardwareConcurrency`, `navigator.deviceMemory` (nếu có), kích thước màn hình, WebGL renderer string, và một bài đo 1 giây lúc vào lớp.
- Chạy liên tục: đo thời gian khung hình (rAF). Nếu p95 > 24 ms trong 3 giây → **hạ 1 tier**. Chỉ nâng lại khi p95 < 14 ms trong 30 giây (có trễ để tránh nhấp nháy).
- Game đăng ký `quality.onChange` và phải đáp ứng trong ≤ 1 giây (giảm hạt, tắt filter…).
- Giáo viên có công tắc tay: Tự động / Cao / Vừa / Thấp, và **Chế độ yên tĩnh** (giảm chuyển động + âm thanh).

## 3. Ngân sách (đưa vào CI)

| Hạng mục | Mục tiêu khởi điểm | Công cụ kiểm |
|---|---|---|
| JS của shell (console+stage) | ≤ 250 KB gzip | `size-limit` |
| Mã mỗi game (không gồm engine) | ≤ 150 KB gzip | `size-limit` |
| JS Góc học tập + Khu trò chơi tiếng Trung + trang cá nhân học viên (route nạp lười, ADR-0015/0017; chunk `zone-*`) | ≤ 120 KB gzip | `js-budget` |
| Phaser 4 | Chỉ tải khi chọn game canvas; chunk riêng | kiểm chunk map |
| Tài nguyên mỗi game | ≤ 3 MB (`high`), ≤ 1.5 MB (`low`) | script `assets:budget` |
| Mỗi file Lottie | ≤ 80 KB `.lottie`, ≤ 30 layer | `assets:budget` |
| Video bài học | ≤ 40 KB/s AV1 720p, `preload="none"`, có poster (MOTION-MEDIA §4) | `assets:budget` + lint HTML |
| Khung hình (tier phù hợp) | p95 ≤ 16.7 ms (`high/medium`), ≤ 33 ms (`low`) | `perf:smoke` (Playwright + CDP) |
| Từ chạm đến phản hồi nhìn thấy | ≤ 100 ms | Playwright |
| Khởi động lạnh offline | ≤ 3 s (`medium`) | Playwright |
| Rò rỉ: mount/destroy một game 20 lần | RAM tăng ≤ 10% | `perf:leak` |

`perf:smoke` chạy với **CPU throttling 4×–6×** (`Emulation.setCPUThrottlingRate`) để mô phỏng máy yếu trên CI.

## 4. Quy tắc animation (DOM)

**Làm:**
- Chỉ animate `transform` và `opacity`. Dùng `will-change` có chọn lọc và gỡ sau khi xong.
- Một timeline GSAP cho cả chuỗi (đèn pha, chuyền bom) thay vì nhiều tween rời.
- `content-visibility: auto` cho danh sách dài; ảo hóa danh sách >50 phần tử.
- Tạm dừng mọi thứ khi tab bị ẩn (`visibilitychange`) và khi game `pause()`.

**Không:**
- Không animate `top/left/width/height/margin`, `box-shadow`, `filter: blur()` trên vùng lớn.
- Không phủ lớp alpha toàn màn hình nhấp nháy.
- Không chạy >3–4 Lottie đồng thời trên `medium/low`.
- Không cập nhật React state trong vòng lặp rAF.

## 5. Quy tắc Canvas/WebGL (Phaser)

- **Giới hạn độ phân giải nội bộ**: kết xuất ở 1920×1080 (hoặc 1280×720 ở `low`) rồi CSS scale lên. Bảng 4K vẽ nguyên độ phân giải là cách chết nhanh nhất (fill-rate).
- Gộp ảnh thành **texture atlas**; dùng object pooling cho đạn/hạt; không `new` trong vòng lặp.
- Tách logic game (đếm điểm, trạng thái) khỏi vòng vẽ; logic nặng có thể đưa vào Web Worker.
- Văn bản trong canvas: bitmap font **phải có glyph tiếng Việt** (Latin Extended Additional: ả, ẫ, ệ, ữ…), padding trên ≥ 0.2em để dấu không bị cắt.

## 6. Pipeline tài nguyên

Bậc thang media (CSS → WAAPI → GSAP → Lottie → canvas → video → WebGL) và lệnh mã hóa video: xem **MOTION-MEDIA.md**.

| Loại | Chuẩn | Ghi chú |
|---|---|---|
| Ảnh | WebP (AVIF nếu đo có lợi) + atlas | Tối đa 2048² mỗi atlas; có bản 50% cho `low` |
| Hoạt hình nhân vật | dotLottie mặc định; Rive chỉ cho mascot cần state machine | Kiểm giấy phép từng asset tải từ kho miễn phí |
| Âm thanh | Sprite hiệu ứng + nhạc/giọng đọc stream; Opus/WebM + AAC/M4A dự phòng | `pnpm media:build` chuẩn hóa loudness; ngân sách ở AUDIO.md §6 |
| Font | woff2, subset Latin + Latin Extended + Vietnamese, tự host | Không tải từ CDN khi đang chạy |
| Offline | Service worker precache theo manifest có phiên bản | Tài nguyên nặng tải theo gói game, có thanh tiến trình |

Âm thanh trình duyệt bị chặn tự phát: **mở khóa AudioContext bằng nút "Bắt đầu tiết học"** — đừng để tiếng trống lần đầu bị câm giữa lớp.

## 7. An toàn cảm quang và khả năng tiếp cận

- Không nhấp nháy quá **3 lần/giây** trên diện rộng (WCAG 2.3.1) — quan trọng với hiệu ứng đèn pha, radar, báo động.
- Tôn trọng `prefers-reduced-motion`; mỗi game có biến thể giảm chuyển động.
- Không truyền đạt ý nghĩa chỉ bằng màu (xem DESIGN-SYSTEM §3).

## 8. Checklist PR (hiệu năng)

- [ ] `pnpm size` đạt ngân sách; không thêm dependency mới >20 KB gzip mà chưa có ADR
- [ ] `perf:smoke` đạt ở tier mục tiêu của game; có ảnh chụp trace nếu thay đổi render
- [ ] `perf:leak` đạt (mount/destroy 20 lần)
- [ ] Có đường lui tier `low` và chế độ giảm chuyển động
- [ ] Không có `filter`/`box-shadow`/layout-property trong keyframes (lint rule)
- [ ] Đã thử trên thiết bị yếu nhất ít nhất 1 lần trước khi phát hành
