# Tasks: retire-classroom

## Phase log
- [x] cp-plan · 2026-11-30 · Size L; chủ dự án chọn A (đóng giao diện + xoá Google Drive); B (xoá tận gốc máy chủ/DB/gói trò chơi lớp) để sau.
- [x] cp-build · 2026-11-30 · xoá (git rm) route lớp học + remote, 8 features (attendance, class-roster, cloud-sync, lesson-recap, lesson-run, question-bank, remote-host, drive-backup), update-chip, landing-sections, use-reveal; router: /lop-hoc, /remote, /dieu-khien, /app, /console, /stage → /tro-choi; trang chủ bỏ dải giáo viên; nav/footer/SEO bỏ lớp học; CSP bỏ Google (gsi, googleapis, frame) + bỏ define mã Drive; admin bỏ thẻ Trường & giáo viên.
- [x] cp-verify · 2026-11-30 · typecheck, lint, boundaries, i18n, tokens, build, scan-bundle, size xanh; shell 249.6 → 171.8 KB; test 136 file xanh + server 33/33 (chạy riêng; lần chạy chung lỗi do hết giờ dựng DB khi máy tải nặng); devices landing + offline xanh. Xoá 7 test thiết bị chỉ dành cho lớp học.
- [x] cp-ship · 2026-11-30 · commit + push dev, đồng bộ bản chạy web.

## Files
- `05-source/frontend/app-classroom/src/app/{router.tsx,app.tsx,seo.ts}`
- `05-source/frontend/app-classroom/src/routes/home/home-page.tsx`
- `05-source/frontend/app-classroom/src/routes/site/{site-nav.ts,site-footer.tsx}`
- `05-source/frontend/app-classroom/vite.config.ts`
- `05-source/frontend/app-classroom/src/routes/{classroom,remote}/**`, `src/features/{attendance,class-roster,cloud-sync,lesson-recap,lesson-run,question-bank,remote-host,drive-backup}/**`, `src/routes/shared/update-chip.tsx`, `src/routes/landing/{landing-sections.tsx,use-reveal.ts}` (xoá)
- `05-source/frontend/app-admin/src/app.tsx`, `src/people/**` (xoá)
- `05-source/frontend/app-classroom/test/{router.test.ts,drive-logic.test.ts (xoá)}`
- `06-testing/20-e2e/offline.e2e.devices.test.ts`, `06-testing/50-devices/landing.devices.test.ts`; xoá `06-testing/20-e2e/{classroom,phone-remote,picture-match,alchemist-match,questions,volunteer}.e2e.devices.test.ts`, `06-testing/50-devices/classroom.devices.test.ts`

## Còn lại (B, khi chủ dự án muốn)
Gói trò chơi lớp học `05-source/frontend/games/*`, module máy chủ classes/sessions/reports/remote/sync, bảng DB lớp học, các spec lớp học (single-page-classroom, phone-remote, lesson-questions, volunteer-answers, student-selection, roster-editor…) vẫn còn nhưng không còn giao diện dùng.
