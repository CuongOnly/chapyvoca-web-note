# Tasks: upgrade-learning-map-art

## Phase log
- `cp-plan` & `cp-design` (2026-11-27): Chủ dự án chọn Option 1 (tranh minh họa 2D chi tiết + nút trạm 3D).
- `cp-build` & `cp-verify` (2026-11-27): Tạo & nén `public/brand/learning-map.jpg` (1280×714, 188 KB), cập nhật `map-art.tsx` và `home.css`; `pnpm check` (shell giảm còn 247.9/250 KB), `pnpm build:site`, `pnpm docs:index` xanh.
- `cp-ship` (2026-11-27): Commit & push `origin/main`.

## Files
- `05-source/frontend/app-classroom/public/brand/learning-map.jpg`
- `05-source/frontend/app-classroom/src/routes/home/map-art.tsx`
- `05-source/frontend/app-classroom/src/routes/home/home.css`

## Checklist
- [x] Vẽ & tối ưu `public/brand/learning-map.jpg`
- [x] Cập nhật `map-art.tsx` và `home.css`
- [x] Chạy `pnpm check`, `pnpm build:site`, `pnpm docs:index`
- [x] Commit & push `origin/main`
