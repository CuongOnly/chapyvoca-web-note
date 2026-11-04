# ADR-0002 — Motion, media & agent skills: chọn gì từ các repo đề xuất

Status: Accepted (2026-11-04, final blueprint review) · Date: 2026-11-03 · Liên quan: ADR-0001, `01-design/20-ui-ux/MOTION-MEDIA.md`

## Context
Mục tiêu sản phẩm: giao diện **rực rỡ, cuốn hút trẻ nhỏ, nhiều hoạt cảnh/“video”** nhưng vẫn **60 fps, tải tức thì, offline**
trên bảng tương tác yếu. 16 nguồn được đề xuất (skill cho AI agent, công cụ dựng video, kho asset, công cụ điều phối agent).
Mỗi nguồn đã được clone và đọc trực tiếp ngày 2026-11-03 (license, ngày commit cuối, nội dung skill, có script cài đặt rủi ro không).

**Phát hiện cốt lõi:** cảm giác “nhiều video” đến từ **chuyển động dựng bằng mã** (CSS/WAAPI/GSAP/SVG/Lottie — vài KB),
không phải từ file MP4. Video thật chỉ dùng cho clip giải thích bài học, mã hóa sẵn, tải lười. Xem bậc thang ở MOTION-MEDIA §1.

## Decision

### A. Áp dụng ngay (skill cho agent trong `.claude/skills/`, ghim commit — không phải dependency runtime)

| Nguồn | License · commit cuối | Lấy gì | Vì sao |
|---|---|---|---|
| **emilkowalski/skills** @`f1090be` | MIT · 2026-11-02 | `emil-design-eng`, `animate`, `review-animations`, `animation-performance`, `improve-animations`, `find-animation-opportunities`, `remove-animations`, `animation-vocabulary` | Đúng triết lý “taste + hiệu năng”: khung quyết định *có nên animate không*, easing ease-out mạnh, thời lượng, `:active` scale, springs, cheatsheet hiệu năng. **Bỏ** `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`, `apple-design` (không đúng nền tảng). |
| **greensock/gsap-skills** @`aed9cfd` | MIT (skill) · 2026-04-21 | `gsap-core`, `gsap-timeline`, `gsap-performance`, `gsap-utils`, `gsap-plugins`, `gsap-react` | GSAP đã nằm trong stack; skill chính hãng giúp agent dùng đúng `timeline`, `quickTo`, `gsap.context().revert()` (khớp yêu cầu `destroy()`). `gsap-scrolltrigger` chỉ cho trang giới thiệu, không cho Stage. |
| **diffusionstudio/lottie** (`text-to-lottie`) @`3c72912` | MIT · 2026-07-25 | Skill tạo Lottie JSON từ mô tả/SVG, kiểm bằng Skia Skottie | Sinh mascot, huy hiệu, hiệu ứng thưởng **dạng vector vài chục KB** thay vì video. Chạy ở **máy tác giả** (bun + Vite), đầu ra là `.lottie` đưa vào `assets/`. |
| **kitbitz.art** | CC0 (trang web ghi rõ) | Minh họa vẽ tay SVG/PNG cho cảnh nền, thẻ câu hỏi | Miễn phí thương mại; SVG nhẹ. Tối ưu bằng SVGO trước khi nhập. |
| **3dicons.co** | CC0 (trang web ghi rõ) | Icon 3D xuất sẵn WebP cho phần thưởng/huy hiệu | Có “cảm giác 3D” **không cần three.js runtime** (0 KB JS). |

Quy tắc art direction (DESIGN-SYSTEM §10) vẫn áp dụng: **mỗi theme một phong cách**. Đề xuất: kitbitz (vẽ tay) cho `g1-2`/`g3-5`,
3dicons (3D bóng) cho huy hiệu `g3-5` trở lên. Không trộn hai phong cách trong cùng một cảnh.

### B. Áp dụng có điều kiện (công cụ sản xuất nội dung, chạy ngoài app)

| Nguồn | License | Dùng khi | Điều kiện |
|---|---|---|---|
| **cth9191/animate** @`7e5eb56` | MIT · 2026-10-05 | Clip mở bài / giải thích 20–60 s (canvas tất định → MP4) | **Lựa chọn mặc định cho video.** Xuất qua pipeline MOTION-MEDIA §4 (AV1/VP9 + H.264, ≤ ngân sách). Không nhúng kit vào app. |
| **haidrrrry/claude-remotion-skill** @`1dcbe5e` | Skill MIT · 2026-08-12 | Video chất lượng “motion graphics” có phụ đề khớp lời | **Remotion không “free cho mọi người” như README của skill ghi.** License Remotion: miễn phí cho cá nhân, tổ chức phi lợi nhuận, công ty ≤ 3 nhân viên; còn lại cần Company License. Chốt tư cách pháp nhân trước khi dùng. |
| **cloudai-x/threejs-skills** @`0e18186` | MIT · 2026-10-19 | Chỉ khi một game *thực sự* cần 3D (giai đoạn 3) | three.js tối thiểu ~150 KB+ gzip → vượt ngân sách game. Cần ADR riêng + chunk lười + đường lui tier `low`. Ưu tiên 3dicons (ảnh) trước. |
| **opendatalab/mineru** @`a8bcbc3` | Apache-2.0 + điều khoản bổ sung | Giai đoạn 2: tách giáo án PDF/DOCX/PPTX → văn bản cho trợ lý tạo đề | Python + mô hình nặng: **chạy ở máy giáo viên/máy chủ nội bộ**, không trong PWA. Nếu cung cấp dịch vụ online phải ghi rõ “sử dụng MinerU” (điều khoản §2). Gỡ P1 trước khi đưa đầu ra cho AI. |
| **lirantal/repolyze** @`14d478a` | Apache-2.0 · 2026-10-29 | Báo cáo sức khỏe repo định kỳ (bus factor, hoạt động, test) | Công cụ dev, chạy bằng phiên bản ghim (`pnpm dlx repolyze@<ver> --markdown .`), không vào runtime. |

### C. Không áp dụng (lúc này)

| Nguồn | Lý do |
|---|---|
| **freshtechbro/claudedesignskills** | Rộng (27 plugin: Babylon, A-Frame, PlayCanvas, Barba…), commit cuối 2025-11, chồng chéo và cũ hơn các skill chính hãng ở mục A. Kéo agent về phía thư viện nặng → trái “zero-bloat”. |
| **debpalash/voicestudio** | **AGPL-3.0** → bị chặn bởi allowlist license (SECURITY §3). Có thể chạy *riêng như công cụ bên ngoài* để tạo file đọc lời, nhưng phải kiểm license từng mô hình giọng và chất lượng tiếng Việt; không tích hợp mã. |
| **vectorize-io/hindsight** | Bộ nhớ agent tự ghi hội thoại → mâu thuẫn SECURITY §5 (dữ liệu trẻ em, bộ nhớ tự động). Xem xét lại chỉ khi chạy hoàn toàn cục bộ và có rà soát. |
| **hydra-db/open-glean** | Không gian làm việc dựa trên dịch vụ đám mây Hydra DB → dữ liệu rời thiết bị; không phục vụ frontend. |
| **thruwire/foreman** | Giám sát agent dùng worker Codex/OpenCode và API quyết định của bên thứ ba; thêm một bề mặt dữ liệu. Quy trình “test + reviewer khác” ở AI-WORKFLOW đã bao phủ. |
| **mvschwarz/openrig** | Điều phối đội agent Claude Code + Codex qua tmux — hợp ý tưởng AI-WORKFLOW nhưng thêm vận hành. Xem lại khi đã có ≥ 3 game và CI ổn định. |

## Consequences
+ Agent được “dạy gu” chuyển động (Emil) + dùng GSAP đúng cách (chính hãng) → ít vòng sửa, ít jank.
+ “Nhiều video” được thực hiện chủ yếu bằng vector/mã → tài nguyên mỗi game giữ trong ngân sách PERFORMANCE §3.
+ Không thêm dependency runtime mới nào; mọi thứ ở mục A/B là công cụ tác giả hoặc skill.
− Phải duy trì script cài skill ghim commit (`00-bootstrap/30-tools/install-skills.sh`) và rà lại mỗi quý.
− GSAP dùng “Standard No-Charge License” (miễn phí kể cả plugin sau khi Webflow mua lại) — không phải license OSI; giữ trong danh sách “xem tay”.

## Revisit when
Phase 0 đo được thiết bị `low` không chạy nổi Lottie/WAAPI như giả định; hoặc dự án đổi tư cách pháp nhân (ảnh hưởng license Remotion);
hoặc một game được duyệt cần 3D thật.
