# DESIGN SYSTEM — Quy chuẩn thiết kế

> Một hệ token, nhiều "áo" theo khối lớp. Đọc được từ cuối lớp (6–8 m), dịu mặc định, **mỗi game chỉ có một khoảnh khắc đáng nhớ**.

## 1. Khối lớp (theme) — theo chương trình Việt Nam, không theo tuổi

| Theme ID | Đối tượng | Tính cách giao diện | Cường độ mặc định |
|---|---|---|---|
| `preschool` | Mầm non 3–5 tuổi (giai đoạn sau) | Nhân vật lớn, ít chữ, chạm to, giáo viên dẫn dắt | `calm` |
| `g1-2` | Lớp 1–2 | Màu tươi, mascot, âm thanh vui, không đếm ngược gắt | `calm` |
| `g3-5` | Lớp 3–5 | Cốt truyện ngắn (phi hành gia, đua thuyền), huy hiệu | `normal` |
| `g6-9` | Lớp 6–9 | Hiện đại, chiến thuật, bảng xếp hạng **theo tổ** | `normal` |
| `g10-11` | Lớp 10–11 | Tối giản, "phòng thí nghiệm/mật mã", ít trẻ con | `normal`–`hype` |

Ghi chú: **0–3 tuổi chưa hỗ trợ ở v1** (xem GAME-DESIGN-RULES §1). Lớp ghép tuổi → theme theo *khối lớp của lớp học*, giáo viên đổi được.

Theme = **bộ token + biến thể component + cường độ chuyển động + hồ sơ âm thanh + mức áp lực thời gian**. Không tách codebase theo tuổi.

## 2. Token (nguồn sự thật: JSON → CSS variables)

Quy trình: Figma (token) → JSON (Style Dictionary) → `05-source/frontend/ui/tokens.css`. Tailwind chỉ là cú pháp trỏ vào biến CSS.

**Màu theo vai trò, không theo tên màu:** `surface`, `surface-raised`, `on-surface`, `primary`, `on-primary`, `accent`, `success`, `warn`, `danger`, `focus`, `scrim`.
- Chữ trên Stage: tương phản **≥ 7:1**. Chrome giao diện: ≥ 4.5:1. Phòng sáng + máy chiếu → mặc định nền sáng; cảnh hồi hộp có thể dùng nền tối.
- Mỗi theme 5–6 màu gốc; kiểm mô phỏng mù màu đỏ–lục.

**Khoảng cách:** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64. **Bo góc:** theo vai trò (nút / thẻ / chip), không dùng một bán kính cho mọi thứ.

**Kích thước chiếu (tại 1080p):** chữ thân ≥ 32 px; câu hỏi 40–64 px; tên học sinh 28–36 px; nét viền ≥ 3 px; vùng chạm ≥ 56 px (lớp 1–2: ≥ 72 px).

## 3. Không truyền đạt chỉ bằng màu

Trạng thái học sinh trên Stage (`fresh` mới / `recent` vừa gọi / `due` sắp tới lượt) dùng **màu + hình + nhãn**: ○ xanh, ◐ vàng, ● đỏ viền đậm. Đúng/sai: biểu tượng ✓ / ○ cộng màu, không chỉ đỏ/xanh.

## 4. Chữ viết tiếng Việt

- Font hỗ trợ đầy đủ dấu tiếng Việt, tự host woff2, subset Latin + Latin Extended + Vietnamese. Ứng viên: **Be Vietnam Pro** (UI), **Baloo 2** hoặc **Nunito** (phong cách vui cho lớp nhỏ), **Lexend** (dễ đọc). Kiểm lại hỗ trợ glyph trước khi chốt.
- `line-height` ≥ 1.35 (dấu chồng như ệ, ữ, ẳ); canvas text có padding trên ≥ 0.2em.
- Test snapshot cho chuỗi khó: "Nguyễn Thuỳ Ái Nhiên", "Phương trình hoá học", "Trường THCS Lê Quý Đôn".
- Công thức: KaTeX + mhchem (`\ce{}` cho phương trình hóa học). Không dựng công thức bằng ảnh.

## 5. Chuyển động

| Token | Giá trị khởi điểm | Dùng cho |
|---|---|---|
| `motion.instant` | 80 ms | Phản hồi chạm |
| `motion.quick` | 160 ms | Hover, chip đổi trạng thái |
| `motion.base` | 280 ms | Mở thẻ, chuyển cảnh nhỏ |
| `motion.calm` | 480 ms | Hiện câu hỏi, giải thích |
| `motion.dramatic` | 900 ms | Công bố kết quả |
| `motion.suspense` | 3–8 s (theo theme) | Vòng quay, đèn pha, chuyền bom |

Easing (theo skill `emil-design-eng`, ADR-0002):

| Token | Giá trị | Dùng cho |
|---|---|---|
| `ease.out` | `cubic-bezier(.23,1,.32,1)` | **Mọi thứ xuất hiện/biến mất**, phản hồi chạm |
| `ease.in-out` | `cubic-bezier(.77,0,.175,1)` | Vật di chuyển trên màn hình (thẻ trượt, lấy đà vòng quay) |
| `ease.spin` | `cubic-bezier(.12,.67,.12,1)` | Vòng quay/cuộn tên giảm tốc dài |
| `spring.pop` | GSAP `back.out(1.7)` hoặc `linear()` spring, bounce .25 | Tên được gọi, huy hiệu (nảy nhẹ hơn ở `g10-11`) |

**Không** dùng `ease-in` cho UI. **Không** `transition: all` — liệt kê thuộc tính. Nút: `:active { transform: scale(.96) }` 100–160 ms.
Hover chỉ bật trong `@media (hover: hover) and (pointer: fine)` — bảng cảm ứng không có hover, tránh “dính” trạng thái.
Chuyển động người dùng thấy hàng chục lần mỗi tiết (chip, nút chuyển câu) giữ ≤ 200 ms hoặc bỏ hẳn.

**Cường độ:** `calm` (ít hạt, không rung màn hình) · `normal` · `hype` (rung nhẹ, hạt dày, âm trống). **Giáo viên đổi được.** `reduced`/`quiet` luôn thắng.

**Quy tắc:** chuyển động do người dùng bấm thì được dùng thoải mái; chuyển động tự phát chỉ để hướng sự chú ý, tối đa một "màn trình diễn" nổi bật mỗi màn hình. Không fade-and-slide cho mọi khối.

## 6. Âm thanh

Kỹ thuật (bộ trộn, ducking, ngân sách, pipeline): **AUDIO.md**. Mục này giữ phần cảm giác và giọng điệu.

- Chuẩn hóa độ to (mục tiêu khoảng −16 LUFS), có trần đỉnh; không có tiếng đột ngột lớn hơn ~6 dB so với nền.
- **"Silence drop"** (ngắt nhạc đột ngột) chỉ dùng từ `g3-5` trở lên; lớp nhỏ dùng tín hiệu mềm.
- Mỗi cue âm thanh có tương đương hình ảnh (cho phòng ồn / học sinh khiếm thính). Công tắc tắt tiếng luôn thấy trên Console.
- Mở khóa âm thanh bằng nút "Bắt đầu tiết học" (chính sách tự phát của trình duyệt).

## 7. Áp lực thời gian theo **loại câu hỏi**, không chỉ theo tuổi

| Loại nhiệm vụ nhận thức | Thời gian gốc | Hệ số theo theme |
|---|---|---|
| Nhớ/nhận diện (từ vựng, mốc thời gian) | 8–15 s | `g1-2` ×2 · `g3-5` ×1.5 · `g6-9` ×1 · `g10-11` ×1 |
| Tính toán/áp dụng | 20–45 s | như trên |
| Phân tích/lập luận/phản biện | 45–120 s | như trên; **không** dùng đếm ngược gắt |

Giáo viên chỉnh được; có nút "thêm thời gian" kín đáo cho học sinh cần hỗ trợ (không hiện trên Stage).

## 8. Component chính (Stage)

`QuestionCard` · `AnswerOption` · `TimerRing` · `StudentChip` (avatar + tên hiển thị + trạng thái) · `TeamBadge` · `ExplanationPanel` (kèm hình minh họa) · `RewardBurst` · `HostBar` (chỉ trên Console).
Mỗi component có: bản `reduced`, bản `low` tier, story (Storybook hoặc trang demo), và test hình ảnh ở 3 kích thước (1280×720, 1920×1080, 3840×2160).

## 9. Giọng văn (tiếng Việt, hướng học sinh)

- Khích lệ, cụ thể: "Chưa đúng — cùng xem lại nhé", "Gần rồi! Thử nghĩ về…". **Không** "Sai!", không biểu tượng chế giễu.
- Mặc định hiển thị **tên gọi** (ngắn, đọc được từ cuối lớp); giáo viên bật được tên đầy đủ (ADR-0004). Không bảng xếp hạng cá nhân cho `g1-2`/`g3-5`; ưu tiên tổ/lớp.
- Nút nói đúng việc: "Gọi bạn tiếp theo", "Xem lời giải" — một hành động giữ một tên xuyên suốt luồng.

## 10. Phong cách hình ảnh (art direction)

Một họa sĩ/phong cách cho toàn bộ mascot và cảnh; vector là chính; bảng màu giới hạn; mỗi theme một mascot. Tài nguyên mua/tải về: lưu **giấy phép** cạnh file (`10-other/assets/LICENSES.md`).
Nguồn CC0 đã duyệt: kitbitz.art (minh họa vẽ tay SVG), 3dicons.co (icon 3D WebP). Không trộn hai phong cách trong một cảnh (ADR-0002).

## 11. Cuốn hút trẻ nhỏ mà không nặng (“delight budget”)

Mỗi màn hình Stage có đúng **3 lớp sống động**, theo thứ tự ưu tiên khi hạ tier:
1. **Phản hồi** (luôn có, kể cả `low`): nút co giãn khi chạm, tên bật ra, ✓ hiện kèm chữ.
2. **Nhân vật** (`medium`+): mascot thở (scale 1→1.03, 3 s), chớp mắt ngẫu nhiên 3–6 s, vẫy tay khi trả lời đúng.
3. **Không khí** (`high`): mây/sao parallax, pháo giấy canvas.

Bảng màu mẫu `g1-2` (nền sáng, chữ ≥ 7:1 trên Stage): `surface #FFF8EC` · `on-surface #2B2140` · `primary #FF6B4A` ·
`accent #3DB8FF` · `success #27B36A` · `warn #FFC23D` · `sky #BDE7FF`. Kiểm mô phỏng mù màu trước khi chốt.
Chữ: **Baloo 2** (tiêu đề, tên) + **Be Vietnam Pro** (thân). Số điểm dùng `font-variant-numeric: tabular-nums` để không “nhảy”.
Tham chiếu sống: `01-design/20-ui-ux/prototypes/stage-demo/index.html`.
