# AUDIO — Âm thanh, nhạc, giọng đọc và video kết hợp, mượt và nhẹ

> Quyết định: ADR-0007. Mã nguồn tham chiếu: `openspec/changes/engine-audio/draft/audio-manager.ts` (~2 KB gzip, 16 bài kiểm tra Chromium đạt).
> Đọc kèm DESIGN-SYSTEM §6 (giọng điệu âm thanh) và MOTION-MEDIA §4 (video).

## 1. Bốn kênh, một bộ trộn
```
 sfx (sprite đã decode) ──┐
 music (<audio> stream) ──► duck ─┐
 voice (<audio> stream) ──────────┼─► master ─► limiter (-3 dB) ─► loa
 video (<video> element) ─────────┘
```
| Kênh | Nguồn | Vì sao như vậy |
|---|---|---|
| `sfx` | 1 file sprite (Opus/WebM + AAC/M4A), decode 1 lần | Phát tức thì, < 10 ms; một request cho mọi tiếng |
| `music` | `<audio>` stream qua `MediaElementSource` | 1 phút nhạc decode sẵn tốn ~23 MB RAM; stream chỉ vài trăm KB |
| `voice` | `<audio>` stream, mono | Lời đọc câu hỏi/lời giải; tự hạ nhạc khi đọc |
| `video` | `<video>` của bài học, tiếng đi qua bus | Video phát → nhạc tự hạ; dừng → nhạc trở lại |

Game chỉ thấy `AudioPort` trong contract (`play(cue)`, `stopAll()`). Nhạc, giọng đọc, video do **host** điều khiển.

## 2. Mức âm lượng và giới hạn
| Loại | Chuẩn hóa | Định dạng |
|---|---|---|
| Hiệu ứng | loudnorm I=-14 LUFS, đỉnh -3 dBTP, cắt khoảng lặng, ≤ 3 s/cue | sprite Opus 64k + AAC 96k |
| Nhạc nền | I=-20 LUFS (nằm dưới lời nói) | Opus 64k stereo + AAC 96k |
| Giọng đọc | I=-16 LUFS | Opus 32k mono + AAC 64k |
| Video | không kèm tiếng (`-an`) | lời thuyết minh đặt ở `voice/` để tắt/bật riêng và có phụ đề |

Limiter trên master (ngưỡng -3 dB) chặn tiếng đột ngột. Ducking: nhạc giảm 10–14 dB trong ~40 ms khi có giọng đọc/video, trả lại trong ~250 ms.

## 3. Hồ sơ theo khối lớp (`PROFILES`)
| Khối | sfx | music | duck | silence-drop |
|---|---|---|---|---|
| preschool, g1-2 | 0.70–0.75 | 0.35–0.40 | -14 dB | tắt (chỉ tín hiệu mềm) |
| g3-5, g6-9 | 0.80 | 0.45–0.50 | -12 dB | bật |
| g10-11 | 0.80 | 0.50 | -10 dB | bật |

**Chế độ yên tĩnh:** nhạc 0, hiệu ứng còn một nửa, giọng đọc/video giữ nguyên. **Tắt tiếng** (luôn hiện trên Console): mọi kênh về 0.

## 4. Vòng đời
1. Nút "Bắt đầu tiết học" gọi `unlock()` (chính sách autoplay của trình duyệt; có bước làm ấm cho iOS).
2. `load(manifest)` chỉ decode sprite hiệu ứng.
3. `visibilitychange` → `setPageVisible(false)`: dừng nhạc và tạm ngưng AudioContext; trở lại thì phát tiếp.
4. Mỗi cue phát ra sự kiện `{type:"cue"}` để host hiển thị **tín hiệu hình tương đương** (DESIGN-SYSTEM §6: lớp ồn, học sinh khiếm thính).
5. `destroy()` dừng mọi nguồn, gỡ media element, đóng AudioContext; gọi hai lần vẫn an toàn.

## 5. Quy trình tác giả (máy giáo viên/thiết kế, không chạy trên trình duyệt)
```bash
# 1) Hiệu ứng bằng ZzFX: thiết kế tại killedbyapixel.github.io/ZzFX, dán mảng tham số vào 05-source/frontend/media-src/audio/sfx.zzfx.json
pnpm media:zzfx            # -> 05-source/frontend/media-src/audio/sfx/*.wav (randomness tắt để mỗi lần build giống nhau)
# 2) Đặt thêm file gốc: 05-source/frontend/media-src/audio/{sfx,music,voice}/*.wav|flac|mp3, 05-source/frontend/media-src/video/*.mp4
pnpm media:build           # chuẩn hóa, sprite, Opus+AAC, video AV1+H.264+poster, 05-source/frontend/app-classroom/public/media/manifest.json
pnpm media:check           # CI: thất bại nếu vượt ngân sách §6
```
File gốc (`05-source/frontend/media-src/`) lưu bằng Git LFS (`.gitattributes`); `05-source/frontend/app-classroom/public/media/` là sản phẩm build, không commit.

## 6. Ngân sách (`00-bootstrap/30-tools/media/media.budget.json`)
| Hạng mục | Mức trần |
|---|---|
| Sprite hiệu ứng | ≤ 150 KB mỗi định dạng; mỗi cue ≤ 3 s |
| Nhạc | ≤ 560 KB/phút (Opus) |
| Giọng đọc | ≤ 300 KB/phút (Opus) |
| Video | AV1 ≤ 40 KB/s, ≤ 60 s/clip |
| Cả gói media một bài | ≤ 8 MB |
| Mã AudioManager | ~2 KB gzip (thay Howler ~8 KB) |

## 7. Nguồn âm thanh được phép
- Tự tạo: ZzFX (MIT; âm thanh do bạn tạo ra là của bạn), ghi âm giọng đọc của giáo viên/nhóm dự án (có đồng ý).
- CC0: Kenney (gói Audio/Music Jingles), OpenGameArt **chỉ khi lọc CC0**. Pixabay/Freesound: đọc giấy phép từng file.
- Ghi từng file vào `10-other/assets/LICENSES.md`. Không dùng nhạc có lời có bản quyền, kể cả "chỉ dùng trong lớp".

## 8. Checklist PR (âm thanh/video)
- [ ] Âm thanh mới đi qua `pnpm media:build`, không nhúng file thô vào code
- [ ] `pnpm media:check` xanh; giấy phép đã ghi vào `10-other/assets/LICENSES.md`
- [ ] Có tín hiệu hình tương đương cho cue mới; tôn trọng quiet/mute
- [ ] Video không có tiếng trong file; lời đọc ở `voice/` + phụ đề `.vtt`
- [ ] Không tạo thêm `AudioContext` (chỉ AudioManager); không decode nhạc/giọng đọc vào bộ nhớ
