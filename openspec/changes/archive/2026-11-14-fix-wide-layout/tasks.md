# fix-wide-layout — S: toàn chiều ngang theo màn hình + bảng học rộng + Luyện dịch dễ thấy (chủ dự án 2026-11-14)

## Files
- 05-source/frontend/app-classroom/src/routes/site/{site.css (--site-max 1920), site-layout.tsx (bỏ biến thể hẹp), site-nav.ts (Luyện dịch trên menu chính)}
- 05-source/frontend/app-classroom/src/routes/home/{home-page.tsx, home.css (900–1679: bản đồ | đấu trường, bảng học trọn ngang; ≥1680: 2 cột bảng rộng; thẻ game 3 cột khi hẹp; bản đồ gọn ẩn trang trí đè)}
- 05-source/frontend/app-classroom/src/routes/practice/translate-page.tsx
- 05-source/frontend/app-classroom/src/routes/learn/{learn-page.tsx (thẻ Luyện dịch), learn-t.ts (new), hsk-note.tsx, i18n/{vi,en}.json}
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json (site.nav.translate)

## Phase log
- [x] build · 2026-11-14 · full width (≤1920), board full-width row under 1680 px, translate in main nav + learn corner
- [x] verify · 2026-11-14 · screenshots 390/1024/1280/1440/1920 no overflow, no broken image; check 501/501; devices 110/110 (careers selector clash fixed: own class ln-corner--translate); shell 249.0/250
