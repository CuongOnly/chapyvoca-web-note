# Proposal: redesign-2026-bento-ui

## Problem

Giao diện hiện tại của ChapyVoca vẫn mang dáng dấp của một trang web học tập truyền thống (nền vàng phẳng đơn điệu, các hộp màu bệt kiểu cũ, bảng `<table>` kẻ nét đứt `2px dashed`, nút bấm tĩnh và thiếu các hiệu ứng tương tác vi mô). Để sản phẩm thực sự **đẹp, hiện đại, mới mẻ, thu hút và có chất riêng khác biệt của năm 2026** — đồng thời vẫn **mượt tuyệt đối (60–120fps, 0 lag trên cả máy yếu và điện thoại)** — chúng ta cần kết hợp:
1. **Kiến trúc Motion & Micro-interactions chuẩn các GitHub UI hàng đầu 2026** (lấy cảm hứng từ *Magic UI*, *Aceternity UI*, *Cult UI*, *Motion Primitives*, *Linear/Raycast* và triết lý *Emil Kowalski*), vận hành trực tiếp trên **WAAPI (`@classplay/engine-kit` `animate`/`presets`) + Pooled Canvas 2D (`createConfetti`) + CSS Custom Properties không qua React re-render**.
2. **Ngôn ngữ thị giác độc bản "Neo-Lantern Holo-Bento 2026" (Đông Phương Hiện Đại & Kính Xúc Giác Đa Tầng):** Kết hợp nền Gốm Sứ Ngà Ấm (*Warm Silk Porcelain*) / Đá Hắc Diện (*Obsidian Jade* ở Dark Mode), lưới chấm kiến trúc (*Architectural Dot-Grid*), thẻ Bento có chữ Hán chìm nghệ thuật (*Calligraphy Watermark Seal*), ánh sáng viền theo con trỏ (*Cursor Spotlight*), thanh trượt tab biến hình (*Morphing Sliding Pill*) và hiệu ứng nghiêng 3D (*Spring Perspective Tilt*).

## Options

1. **Option A — Chỉ chỉnh sửa màu sắc & bo góc CSS cơ bản:**
   - Không có hệ thống Motion Primitives, không có hiệu ứng Spotlight/Tilt/NumberTicker, giữ nguyên bố cục tĩnh.
   - *Trade-off:* Vẫn tạo cảm giác là một trang web thông thường, chưa đủ độ thu hút và mới lạ.
2. **Option B (Chosen) — Kiến trúc "Neo-Lantern Holo-Bento 2026" + Bộ Motion Primitives 60fps Siêu Mượt (`engine-kit` WAAPI + GPU CSS Variables + Pooled Canvas):**
   - Xây dựng bộ **2026 Motion & Interactive Primitives** ngay trên nền `@classplay/engine-kit` (`animate`, `presets`, `createConfetti`, `motionReduced`) kết hợp kỹ thuật từ các GitHub UI xuất sắc nhất (*Magic UI / Aceternity / Linear / Emil Kowalski*):
     - **0% React Re-render trong vòng lặp chuyển động:** Mọi hiệu ứng theo chuột (`SpotlightCard`, `Tilt3DCard`) ghi trực tiếp biến CSS (`--mx`, `--my`, `--rx`, `--ry`) qua `requestAnimationFrame` thụ động (`passive: true`), chỉ bật trên thiết bị có con trỏ tinh (`@media (hover: hover) and (pointer: fine)`).
     - **100% GPU Compositor (`transform` + `opacity`):** Thanh trượt tab (`SlidingPill`), dải sáng chạy quanh viền (`BorderBeam` / `ShimmerCTA`), hiệu ứng xuất hiện tuần tự (`StaggerReveal`), bộ đếm số mượt (`NumberTicker`) và hiệu ứng xếp chồng thẻ 3D (`CardStack3D`) chỉ tác động lên `transform` và `opacity` — cam kết **0 layout thrashing, 0 paint lag**.
     - **Tự động thích ứng phần cứng (`QualityGovernor` & `prefers-reduced-motion`):** Tắt ngay lập tức mọi hiệu ứng trang trí khi máy yếu, khi tab ẩn hoặc khi bật chế độ Yên tĩnh trong lớp học.
   - Nâng cấp toàn diện 9 phân khu với bố cục bất đối xứng (Asymmetric Bento), chữ Hán nghệ thuật in chìm (Watermark Seal) và các tiện ích tương tác tức thì ngay từ giây đầu tiên vào trang.
3. **Option C — Nạp nguyên bộ thư viện nặng (Three.js / Rive / Framer Motion đầy đủ trên mọi thẻ):**
   - *Trade-off:* Tăng >60–150 KB gzip JS, gây nghẽn main-thread khi render danh sách từ vựng dài và dễ tụt FPS trên bảng tương tác lớp học. Loại bỏ.

## Chosen approach

Triển khai **Option B** qua **4 Chặng (Phases)** đồng bộ, vừa lột xác hoàn toàn diện mạo thị giác vừa đảm bảo hiệu năng đỉnh cao:

---

### 1. Bộ "2026 High-FPS Motion & UI Primitives" (Chuẩn GitHub Top-Tier, 0 Lag)

Xây dựng module dùng chung `05-source/frontend/app-classroom/src/routes/shared/motion-primitives.tsx` (kết nối với `@classplay/engine-kit`):

1. **`SpotlightBento` (Hiệu ứng Ánh sáng Viền & Bề mặt theo Con trỏ — chuẩn Linear / Magic UI):**
   - Khi di chuột trên máy tính, một quầng sáng ấm áp (`radial-gradient(360px circle at var(--mx) var(--my), ...)`) trượt mượt theo mũi chuột trên mặt kính và viền thẻ.
   - *Tối ưu:* Dùng 1 listener `pointermove` gắn `requestAnimationFrame` cập nhật trực tiếp DOM style — **không gọi `setState`**, tốn `0 ms` React reconciliation, tự động vô hiệu hóa trên màn hình cảm ứng để tiết kiệm pin.
2. **`Tilt3DCard` (Hiệu ứng Nghiêng Không Gian 3D + Vệt Phản Quang Kính — chuẩn Aceternity UI):**
   - Áp dụng cho thẻ Bản đồ học tập, thẻ Đấu trường game, Bục vinh danh Top 3 và Thẻ lật Flashcard: nghiêng nhẹ `±3.5deg` theo góc chuột với lò xo trả về mượt (`cubic-bezier(0.22, 1, 0.36, 1)`).
3. **`NumberTicker` (Bộ Đếm Số Động học `tabular-nums` — chuẩn Cult UI / Motion Primitives):**
   - Điểm XP, Chuỗi ngày học (Streak 🔥) và Điểm thi đua tăng tốc mượt mà từ `0 → giá trị thực` qua `requestAnimationFrame` với hàm giảm tốc bậc 3 (`easeOutCubic`), dùng `font-variant-numeric: tabular-nums` để không bao giờ giật khung chữ.
4. **`StaggerReveal` & `SlidingPill` (Chuỗi Xuất Hiện Tuần Tự & Viên Thuốc Trượt WAAPI):**
   - Tận dụng `animate()` và `presets.stagger()` của `@classplay/engine-kit` để các thẻ Bento lướt lên nhẹ nhàng (`translateY(10px) scale(0.98) -> none`, `duration: 240ms`, `stagger: 45ms`) và viền chọn tab trượt mượt giữa các mục.
5. **`CelebrationBurst` (Pháo Giấy & Sao Lấp Lánh 60fps bằng Pooled Canvas):**
   - Gọi trực tiếp `createConfetti` từ `@classplay/engine-kit` khi học viên lật thuộc từ vựng mới hoặc hoàn thành chặng ôn tập — không cấp phát bộ nhớ rác (Zero-GC).

---

### 2. Ngôn ngữ Thị giác "Neo-Lantern Holo-Bento 2026" (Mới lạ, Cuốn hút, Đậm bản sắc)

1. **Hệ màu "Silk Porcelain, Imperial Vermilion, Cyber Jade & Liquid Amber" (`tokens.json` & `site.css`):**
   - **Chế độ Sáng (`sunny`):** Nền chính chuyển sang **Gốm Sứ Ngà Ấm (`#FAF4E4`)** và **Kính Tuyết tùng (`#FFFDF7`)** phủ lưới chấm kiến trúc mảnh (`radial-gradient` 1px cách nhau 24px) cùng 3 luồng cực quang (Aurora Mesh: Vàng Hổ Phách `#FFB020`, Đỏ Chu Sa `#C2410C`, Xanh Ngọc Bích `#1D6AB0`).
   - **Chế độ Tối (`sunny-dark`):** Nền **Đá Hắc Diện (`#181310`)** và **Kính Khói Ấm (`#241C17`)** với viền phát sáng màu Hổ Phách & Ngọc Bích.
   - *(Đảm bảo vượt 100% bài kiểm tra tương phản tự động `contrast.test.ts`: chữ chính ≥ 7:1 WCAG AAA, nút và nhãn ≥ 4.5:1 WCAG AA).*
2. **Thẻ Ấn Triện Chữ Hán Chìm (Calligraphy Watermark Seal Cards):**
   - Các thẻ Góc học tập (`词` Từ vựng, `法` Ngữ pháp, `量` Lượng từ, `句` Mẫu câu), thẻ Cấp độ HSK và thẻ Nghề nghiệp có **ký tự Hán tự/biểu tượng nghệ thuật khổ lớn in chìm nghiêng nhẹ ở góc thẻ** kết hợp lớp kính mờ và huy hiệu 3D nổi phía trước — tạo diện mạo vừa hiện đại chuẩn 2026 vừa đậm chất văn hóa Á Đông.
3. **Header "Floating Glass Dock" (`.sh`):**
   - Thanh điều hướng đầu trang thiết kế như một **Đảo Kính Nổi (Floating Glass Island)** có viền sáng đỉnh `inset 0 1px 0 rgb(255 255 255 / .75)`, các mục menu là viên thuốc tương tác có chỉ báo ánh sáng chân, cụm Cá nhân & Google tích hợp huy hiệu trạng thái trực tuyến.

---

### 3. Nâng cấp Đột phá theo từng Phân khu & Tính năng Tương tác Mới

#### A. Trang chủ (`/`) — "Holo-Bento Command Deck" & Thẻ Lật Tức Thì (`home-page.tsx`, `study-board.tsx`, `home.css`)
- **Tính năng mới 1 — Trạm Chỉ Huy Hôm Nay (Daily Mission & Quick Resume Bento Deck):**
  - Thay lời chào chữ đơn điệu bằng một **Bento Hero 2 ngăn bất đối xứng**:
    - **Ngăn Trái (Mission Control):** Lời chào động + Huy hiệu cấp độ HSK đang chọn + Bộ đếm động `<NumberTicker />` cho **Chuỗi ngày học (Streak 🔥)** & **Tổng XP** + **Vòng tiến độ mục tiêu ngày (SVG Progress Ring)** + Nút **"Tiếp tục hành trình"** có hiệu ứng vệt sáng lướt qua (`Shimmer Beam`).
    - **Ngăn Phải (Interactive "Từ Vựng Trong Ngày" Mini-Flip Card):** Ngay tại đầu Trang chủ, học viên có thể **bấm lật thử thẻ 3D của từ vựng hôm nay**, bấm nghe phát âm giọng chuẩn và bấm **"Đã nhớ! ✨"** để nhận hiệu ứng sao lấp lánh tức thì mà không cần chuyển trang!
- **Bảng Học Tiếng Trung Tương Tác (`StudyBoard`) → "Holo-Deck Cards":**
  - Xóa bỏ hoàn toàn bảng `<table>` kẻ nét đứt cũ; biến mỗi dòng thành một **Thẻ Bento Từ Vựng/Ngữ Pháp nổi** có: cụm chữ Hán lớn trên nền con dấu mờ, Pinyin đóng khung viên thuốc, nhãn Hán Việt, câu ví dụ kèm **Nút Loa Sóng Âm (Animated Soundwave Button)**.
- **Bản Đồ Học Tập (`LearningMap`) & Đấu Trường Trò Chơi (`GameArena`):**
  - Bản đồ có các trạm **Glass Pin Badges** phát sáng; Đấu trường trò chơi dùng thẻ `Tilt3DCard` với khung tranh minh họa nổi và nút "Chơi ngay" xúc giác 3D.

#### B. Góc học tập (`/hoc`), Ôn tập (`/on-tap`), Khu trò chơi (`/tro-choi`) & Học theo nghề (`/nghe-nghiep`)
- **Góc học tập (`/hoc`):**
  - 4 thẻ góc học chuyển sang **Calligraphy Watermark Bento Cards** (`词`, `法`, `量`, `句`) với lớp phủ kính chuyển sắc, thanh tiến độ phát sáng và hiệu ứng `SpotlightBento`.
  - Bộ lọc cấp độ HSK và ô tìm kiếm gộp thành **Floating Control Bar** kiểu Segmented Pill; danh sách từ vựng (`.ln-word`) hiển thị dạng lưới thẻ Bento sắc nét.
- **Ôn tập Flashcard (`/on-tap`):**
  - Thiết kế **3D Stacked Studio Flashcard**: có 2 lớp thẻ xếp chồng phía sau tạo chiều sâu vật lý, mặt thẻ bo squircle sang trọng (bỏ viền cam dày 6px cũ), hiển thị phím tắt gợi ý và bắn pháo giấy Canvas 60fps khi hoàn thành lượt ôn.
- **Khu trò chơi (`/tro-choi`) & Học theo nghề (`/nghe-nghiep`):**
  - Thẻ nghề nghiệp có hiệu ứng Spotlight + nhãn Hán tự chìm; giao diện hội thoại A/B được nâng cấp thành **Studio Roleplay Chat** hiện đại.

#### C. Bảng thi đua (`/thi-dua`), Hỏi đáp Chapy (`/hoi-dap`) & Lớp học (`/lop-hoc`)
- **Bảng thi đua (`/thi-dua`):**
  - **Bục Vinh Danh 3D Hologram (Top 1–2–3):** Khối bục Vàng Hoàng Kim / Bạc Ánh Kim / Đồng Đỏ có ánh sáng phản quang, huy hiệu Vương miện nổi và điểm số chạy bằng `<NumberTicker />`. Thẻ thứ hạng của bản thân (`.lg-me`) chuyển thành **Glowing Glass Banner** nổi bật (bỏ viền nét đứt cũ).
- **Hỏi đáp Chapy (`/hoi-dap`) + Tính năng mới 2 — "Quick Prompt Chips":**
  - Giao diện chuẩn **AI Studio 2026** kèm dải **Chip Gợi Ý Câu Hỏi 1 Chạm** (*"Phân biệt 二 và 两?"*, *"Mẹo nhớ lượng từ HSK 1"*, *"Cách dùng trợ từ 了"*) giúp học viên bắt đầu hội thoại ngay lập tức.
- **Lớp học (`/lop-hoc`):**
  - Đồng bộ thanh công cụ giáo viên, thẻ danh sách lớp và bảng điểm trình chiếu với bề mặt Kính Bento 2026, giữ nguyên kích thước chữ chiếu lớn dễ đọc từ cuối lớp.

## Affected specs

- `openspec/specs/ui-core/spec.md` — cập nhật token màu `sunny` / `sunny-dark` và quy chuẩn bề mặt Bento / nút bấm xúc giác.
- `openspec/specs/ui-sunny-shell/spec.md` — bổ sung kịch bản cho *Daily Mission & Quick Resume Bento Deck* + *Interactive Word-of-the-Day Flip Card* ở Trang chủ.
- `openspec/specs/chapy-assistant/spec.md` — bổ sung kịch bản cho *Quick Prompt Chips* (gợi ý câu hỏi nhanh 1 chạm) ở trang Hỏi đáp Chapy.

## Affected packages

- `05-source/frontend/ui` (`tokens.json`, `tokens.css`, `tokens.ts`, `base.css`)
- `05-source/frontend/app-classroom` (`routes/shared/motion-primitives.tsx`, `routes/site/*`, `routes/home/*`, `routes/landing/*`, `routes/learn/*`, `routes/review/*`, `routes/arcade/*`, `routes/careers/*`, `routes/league/*`, `routes/support/*`, `routes/classroom/*`, `i18n/*`)

## Budget & risk

- **Bundle impact:** `~ +3.2 KB` gzipped (tận dụng tối đa `@classplay/engine-kit` có sẵn + CSS GPU variables; tổng `shell` chỉ ~101 KB / 250 KB cho phép).
- **Performance (Cam kết 0 Lag):**
  - Không dùng `setState` trong sự kiện di chuột hay cuộn trang.
  - Không dùng `filter: blur()` động trên diện rộng; mọi animation đều chạy trên tầng Compositor (`transform`, `opacity`).
  - Tự động tắt hiệu ứng phụ khi thiết bị ở mức `low` hoặc bật `prefers-reduced-motion` / chế độ yên tĩnh.
