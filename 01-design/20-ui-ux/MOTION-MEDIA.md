# MOTION & MEDIA — Nhiều hoạt cảnh, “video”, nhưng siêu nhẹ

> Nguyên tắc: **trẻ thấy “phim hoạt hình”, trình duyệt chỉ thấy transform + opacity.** Đọc kèm PERFORMANCE.md và DESIGN-SYSTEM.md §5, §11.
> Quyết định nguồn gốc: ADR-0002. Bản demo tham chiếu: `01-design/20-ui-ux/prototypes/stage-demo/index.html` (0 dependency, ~30 KB).

## 1. Bậc thang media — luôn chọn bậc thấp nhất đạt được hiệu ứng

| Bậc | Công cụ | Chi phí điển hình | Dùng cho |
|---|---|---|---|
| 0 | CSS transition / `@keyframes` | 0 KB JS | Nhấn nút, hover, nhịp thở mascot, mây trôi |
| 1 | WAAPI (`element.animate`) | 0 KB JS | Vòng quay tới góc đã quyết định, pop tên, chuỗi ngắn có `finished` Promise |
| 2 | GSAP timeline | ~25 KB gzip (dùng chung) | Chuỗi dàn dựng nhiều bước (đèn pha, chuyền bom), cần pause/seek/reverse |
| 3 | SVG minh họa + Lottie (`.lottie`) | 5–80 KB / file + player (đo ở Phase 0) | Mascot có nhiều khớp, huy hiệu, cảnh thưởng |
| 4 | Canvas 2D có pool hạt | 0 KB thư viện | Pháo giấy, sao rơi, ≤ 200 hạt (tier `high`) |
| 5 | Video mã hóa sẵn (AV1/VP9 + H.264) | 150–600 KB / 10 s | Clip mở bài, giải thích thí nghiệm, kể chuyện |
| 6 | Phaser 4 / three.js | 300 KB+ | Chỉ game canvas đông đối tượng; three.js cần ADR riêng |

Quy tắc: **một khoảnh khắc “màn trình diễn” mỗi màn hình** (DESIGN-SYSTEM §5). Phần còn lại là chuyển động phản hồi nhỏ.

## 2. Ngôn ngữ chuyển động cho trẻ (12 nguyên lý hoạt hình, rút gọn)

| Nguyên lý | Áp dụng | Token/tham số |
|---|---|---|
| Lấy đà (anticipation) | Vòng quay lùi 6–10° trước khi quay | `motion.base`, ease `in-out` |
| Co giãn (squash & stretch) | Nút/mascot khi chạm: `scale(1.06, .94)` → `1` | ≤ 160 ms |
| Vượt đích (overshoot) | Tên được gọi “bật” ra | spring `bounce .25–.35` ( `g1-2` ), `.15` (`g10-11`) |
| Theo sau (follow-through) | Ăng-ten/tai mascot lắc trễ 60 ms | `transition-delay` |
| Chuyển động phụ | Mây/sao nền trôi chậm 20–60 s, **linear** | dừng khi `quiet`/reduced |
| Nhịp (timing) | Câu hỏi hiện `calm` 480 ms; công bố `dramatic` 900 ms | DESIGN-SYSTEM §5 |

Không dùng `ease-in` cho phần tử xuất hiện. Không lấy chuyển động làm phần thưởng duy nhất — luôn kèm chữ/biểu tượng (khả năng tiếp cận).

## 3. Lottie / dotLottie
- Tạo bằng skill `text-to-lottie` (ADR-0002 §A) hoặc từ họa sĩ; xuất `.lottie` (nén), **≤ 80 KB**, ≤ 30 layer, không ảnh raster nhúng, ≤ 30 fps nguồn.
- Player tải lười, chỉ khi cảnh cần; đo kích thước player ở Phase 0 và chọn bản nhẹ nhất đạt chất lượng.
- Tối đa 2 Lottie chạy đồng thời ở `medium`, 1 ở `low`; `low` thay bằng khung tĩnh (frame đầu xuất PNG/WebP).
- Lottie trang trí **dừng** khi ra khỏi khung nhìn (`IntersectionObserver`) và khi tab ẩn.

## 4. Video thật — pipeline bắt buộc
Nguồn: skill `animate` (canvas tất định → MP4) hoặc Remotion (kiểm license, ADR-0002 §B).

```bash
# 720p là trần cho Stage (CSS scale lên 1080p/4K). 24–30 fps. Không có âm thanh → -an.
ffmpeg -i src.mp4 -vf "scale=-2:720,fps=30" -c:v libsvtav1 -preset 6 -crf 38 -g 240 -an out.av1.webm
ffmpeg -i src.mp4 -vf "scale=-2:720,fps=30" -c:v libx264 -preset veryfast -crf 26 -profile:v high -pix_fmt yuv420p -movflags +faststart -an out.h264.mp4
ffmpeg -i src.mp4 -vf "scale=-2:720" -frames:v 1 -q:v 70 poster.webp
```

| Hạng mục | Ngân sách |
|---|---|
| Mỗi giây video 720p | ≤ 40 KB (AV1) / ≤ 70 KB (H.264) |
| Một clip | ≤ 60 s; ≤ 2.5 MB AV1 |
| Tổng video mỗi gói bài học | ≤ 8 MB, tải theo gói (precache có tiến trình), không tính vào ngân sách game |

```html
<video muted playsinline preload="none" poster="poster.webp" width="1280" height="720">
  <source src="out.av1.webm" type='video/webm; codecs="av01.0.05M.08"'>
  <source src="out.h264.mp4" type="video/mp4">
</video>
```
- `preload="none"` + `poster` → 0 byte video cho đến khi bấm phát. Phát qua `IntersectionObserver` hoặc nút giáo viên.
- Lời đọc/âm thanh là **audio sprite riêng** (Opus) để tắt tiếng độc lập; có phụ đề `.vtt` tiếng Việt.
- Không dùng video làm nền lặp vô hạn trên Stage (tốn GPU decode cả tiết). Nền động = CSS bậc 0.
- Tier `low`: thay video bằng poster + chuỗi 3–5 ảnh WebP chuyển cảnh bằng opacity.

## 5. “Cảm giác 3D” không cần WebGL
- Icon/huy hiệu 3D: 3dicons (CC0) xuất WebP 256/512 px, `loading="lazy"`, `decoding="async"`.
- Chiều sâu: 3 lớp parallax (nền, giữa, trước) di chuyển bằng `translate3d` theo con trỏ/thời gian — tắt ở `low`.
- Bóng mềm: vẽ sẵn trong SVG/ảnh, **không** animate `box-shadow`/`filter`.

## 6. Âm thanh không tốn byte

> Cập nhật theo ADR-0007: hiệu ứng tạo bằng ZzFX lúc build (`pnpm media:zzfx`), trộn qua `AudioManager`; chi tiết ở **AUDIO.md**.
Tiếng tick, “pop”, “ting” ngắn có thể tổng hợp bằng WebAudio (oscillator + envelope, ~1 KB mã) — demo dùng cách này.
Nhạc nền/lời đọc stream qua `AudioManager` (AUDIO.md) (DESIGN-SYSTEM §6). Mở khóa bằng nút “Bắt đầu tiết học”.

## 7. Quality Governor áp dụng cho media
| Tier | Hạt | Parallax | Lottie | Video |
|---|---|---|---|---|
| `high` | 160–200 | có | 2–3 | AV1 720p |
| `medium` | 80 | có, 2 lớp | 2 | AV1/H.264 720p |
| `low` | 24 | tắt | 1 hoặc ảnh tĩnh | poster + ảnh |
| `reduced` / `quiet` | 0 (thay bằng huy hiệu tĩnh) | tắt | khung tĩnh | không tự phát |

## 8. Tài nguyên & giấy phép
Mọi file nhập vào `assets/` ghi một dòng trong `10-other/assets/LICENSES.md` (nguồn, URL, license, ngày tải, người tải).
SVG từ kho ngoài: chạy SVGO, **xóa `<script>`, `on*=`, `href` ngoài** trước khi commit (SECURITY §3 — vẫn không nhận SVG từ người dùng).

## 9. Checklist PR (media)
- [ ] Đã chọn bậc thấp nhất ở §1; không có video lặp làm nền
- [ ] Video có AV1 + H.264, poster, `preload="none"`, phụ đề, nằm trong ngân sách §4
- [ ] Lottie ≤ 80 KB, có khung tĩnh cho `low`, dừng khi ngoài khung nhìn
- [ ] Có biến thể `reduced`/`quiet`; không nhấp nháy > 3 lần/giây
- [ ] `10-other/assets/LICENSES.md` đã cập nhật
