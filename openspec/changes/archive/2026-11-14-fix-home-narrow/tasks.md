# fix-home-narrow — S: trang chủ hẹp hơn (chừa trống hai bên, dòng không dài) + tab bảng học không bị cắt chữ

## Files
- 05-source/frontend/app-classroom/src/routes/site/site-layout.tsx (prop `narrow` → data-width)
- 05-source/frontend/app-classroom/src/routes/site/site.css (`.site[data-width=narrow] { --site-max: 1140px }`)
- 05-source/frontend/app-classroom/src/routes/home/home-page.tsx (dùng `narrow`)
- 05-source/frontend/app-classroom/src/routes/home/home.css (tab co + xuống dòng thay vì cuộn ẩn, cắt chữ)

## Checks
- Playwright 1920/1280/390: không tràn ngang, không ảnh hỏng, không lỗi trang; `pnpm check`

## Phase log
- [x] build · 2026-11-14 · home max 1280 → 1140 px (header/body/footer aligned), tabs wrap instead of clipping "Từ vựng thương mại"
- [x] verify · 2026-11-14 · Playwright 1920/1280/390 no overflow, no broken image, no page error; pnpm check 492/492; devices 107/107; shell 249.9/250 (CSS only)
