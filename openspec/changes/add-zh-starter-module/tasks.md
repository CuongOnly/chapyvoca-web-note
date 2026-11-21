# Tasks: add-zh-starter-module

## Files
- 05-source/shared/schemas/src/zh/zh-starter.schema.ts
- 05-source/shared/schemas/src/index.ts
- 05-source/frontend/app-classroom/public/packs/zh/starter.json
- 05-source/frontend/app-classroom/src/routes/learn/starter-view.tsx
- 05-source/frontend/app-classroom/src/routes/learn/learn-tabs.ts
- 05-source/frontend/app-classroom/src/routes/learn/learn-page.tsx
- 05-source/frontend/app-classroom/src/routes/learn/deck-view.tsx
- 05-source/frontend/app-classroom/src/routes/learn/learn.css
- 05-source/frontend/app-classroom/src/i18n/vi.json
- 05-source/frontend/app-classroom/src/i18n/en.json
- 05-source/frontend/app-classroom/test/starter-view.dom.test.ts

## Group 1 — Schema & Starter Pack
- [x] Tạo `zh-starter.schema.ts`, export từ `shared/schemas/src/index.ts`.
- [x] Tạo `public/packs/zh/starter.json` (21 thanh mẫu, 36 vận mẫu, 5 thanh điệu, 3 quy tắc biến điệu, 50 bộ thủ cơ bản, 8 nét cơ bản, 7 quy tắc thuận bút).

## Group 2 — Learner UI & Tests
- [x] Tạo `starter-view.tsx`, gắn `mo-dau` đứng đầu `learn-tabs.ts`, thẻ đầu tiên trong `learn-page.tsx`, nút dẫn trước HSK 1 trong `deck-view.tsx`, thêm style trong `learn.css` và i18n `vi.json`/`en.json`.
- [x] Viết `05-source/frontend/app-classroom/test/starter-view.dom.test.ts`.
- Check: `pnpm vitest run --project dom 05-source/frontend/app-classroom/test/starter-view.dom.test.ts`

## Phase log
- [x] plan · 2026-11-21 · M3 của `add-zh-cms-and-starter` (Option A: gói tĩnh `starter.json` + `/hoc/mo-dau` trước HSK 1).
- [x] design · 2026-11-21 · Thiết kế `zhStarterPackSchema`, `starter.json`, `StarterView` (Pinyin/Bộ thủ/Nét viết), 11 tệp.
- [x] build · 2026-11-21 · Tạo schema, gói `starter.json`, `StarterView`, gắn trước HSK 1 + DOM test.
- [x] review · 2026-11-21 · Chữ giao diện qua i18n (vi/en, giọng Chapy), tab đúng ARIA (tabpanel, mũi tên/Home/End), báo khi tìm bộ thủ không thấy, lọc trễ để gõ mượt.
- [x] fix · 2026-11-21 · Mở đầu đứng đầu `LEARN_TABS` làm Ôn tập mặc định chọn "Mở đầu" (nạp nhầm ngữ pháp HSK 1) và Tổng kết đã học có góc 0/0 → thêm `isCardCorner`, chỉ góc có thẻ mới vào Ôn tập / tiến độ.
