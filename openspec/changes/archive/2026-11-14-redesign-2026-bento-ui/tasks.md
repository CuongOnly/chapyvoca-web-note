# Tasks: redesign-2026-bento-ui

## Phase log

- [x] 0. Classify — L
- [x] 1. Plan — proposal.md
- [x] 2. Design — design.md + specs/
- [x] 3. Test — failing tests
- [x] 4. Build — implementation
- [x] 5. Verify — gates green
- [x] 6. Review — security + perf
- [x] 7. Ship — archive + STATE.md

## Files

- `05-source/frontend/ui/src/tokens/tokens.json`
- `05-source/frontend/ui/src/tokens/tokens.css`
- `05-source/frontend/ui/src/tokens/tokens.generated.ts`
- `05-source/frontend/ui/src/styles/base.css`
- `05-source/frontend/app-classroom/src/i18n/vi.json`
- `05-source/frontend/app-classroom/src/i18n/en.json`
- `05-source/frontend/app-classroom/src/routes/shared/motion-primitives.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site.css`
- `05-source/frontend/app-classroom/src/routes/home/home-page.tsx`
- `05-source/frontend/app-classroom/src/routes/home/daily-deck.tsx`
- `05-source/frontend/app-classroom/src/routes/home/study-board.tsx`
- `05-source/frontend/app-classroom/src/routes/home/home.css`
- `05-source/frontend/app-classroom/src/routes/landing/landing.css`
- `05-source/frontend/app-classroom/src/routes/learn/learn-page.tsx`
- `05-source/frontend/app-classroom/src/routes/learn/learn.css`
- `05-source/frontend/app-classroom/src/routes/review/review.css`
- `05-source/frontend/app-classroom/src/routes/arcade/arcade.css`
- `05-source/frontend/app-classroom/src/routes/careers/careers.css`
- `05-source/frontend/app-classroom/src/routes/league/league.css`
- `05-source/frontend/app-classroom/src/routes/support/support-chat.tsx`
- `05-source/frontend/app-classroom/src/routes/support/support.css`
- `05-source/frontend/app-classroom/src/routes/classroom/classroom.css`
- `05-source/frontend/app-classroom/vite.config.ts`
- `05-source/frontend/app-classroom/test/home-daily-deck.dom.test.ts`
- `09-docs/INDEX.md`

## Tasks

- [x] 1. **Chặng 1 — Bộ Motion Primitives 60fps + Hệ màu "Neo-Lantern Holo-Bento 2026" & Floating Glass Shell (`tokens.json`, `base.css`, `motion-primitives.tsx`, `site.css`):** Xây dựng `SpotlightCard` và `NumberTicker` (0 React re-render khi di chuột); cập nhật hệ màu Gốm Sứ Ngà Ấm / Đá Hắc Diện + nền lưới chấm kiến trúc & cực quang (Aurora Mesh); nâng cấp Header thành Floating Glass Island và nút bấm Tactile Soft-3D + Shimmer Beam. Kiểm tra: `pnpm tokens:build && pnpm --filter @classplay/ui test`.
- [x] 2. **Chặng 2 — Trang chủ (`/`) "Holo-Bento Command Deck" & Thẻ Lật Từ Vựng Tức Thì (`home-page.tsx`, `daily-deck.tsx`, `study-board.tsx`, `home.css`, `landing.css`):** Tạo cụm Hero 2 ngăn gồm *Mission Control* (vòng tiến độ XP SVG, `<NumberTicker />` cho Streak & XP, nút học tiếp có Shimmer Beam) và *Interactive Mini-Flip Card* ("Từ vựng trong ngày" lật 3D + nghe phát âm ngay trên Trang chủ); nâng cấp Bản đồ học tập, Đấu trường 3D và Bảng học tiếng Trung tương tác (thẻ Ấn Triện chữ Hán, bỏ kẻ bảng nét đứt). Kiểm tra: `pnpm test`.
- [x] 3. **Chặng 3 — Góc học tập (`/hoc`), Ôn tập 3D (`/on-tap`), Khu trò chơi (`/tro-choi`) & Học theo nghề (`/nghe-nghiep`) (`learn-page.tsx`, `learn.css`, `review.css`, `arcade.css`, `careers.css`):** Chuyển thẻ góc học sang *Calligraphy Watermark Bento Cards* (`词`, `法`, `量`, `句`, `读`, `说`, `业`) có ánh sáng Spotlight; thanh lọc cấp độ kiểu *Segmented Pill*; thẻ Flashcard `/on-tap` có hiệu ứng xếp chồng 3 lớp (*3D Card Stack*) và khung hội thoại nghề nghiệp kiểu AI Voice Studio. Kiểm tra: `pnpm test`.
- [x] 4. **Chặng 4 — Bục Vinh Danh 3D Hologram (`/thi-dua`), AI Studio + Quick Prompt Chips (`/hoi-dap`) & Lớp học (`/lop-hoc`) (`league.css`, `support-chat.tsx`, `support.css`, `classroom.css`):** Nâng cấp bục Top 1–2–3 với chất liệu Vàng/Bạc/Đồng ánh kim; thêm dải *Quick Prompt Chips* 1 chạm cho Hỏi đáp Chapy; đồng bộ giao diện Kính Bento cho Lớp học. Kiểm tra: `pnpm check`.
