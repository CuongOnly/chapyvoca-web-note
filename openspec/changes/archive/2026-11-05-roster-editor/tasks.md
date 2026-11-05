## Files
- 05-source/frontend/app-classroom/src/features/class-roster/{index.ts,model.ts,use-classes.ts,view.tsx,form.tsx,test/model.test.ts,test/view.dom.test.tsx} (new)
- 05-source/frontend/app-classroom/src/app/repos.ts (new)
- 05-source/frontend/app-classroom/src/routes/classroom/{classroom-page.tsx,setup-panel.tsx,classroom.css}
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts
- 06-testing/50-devices/viewports.ts (bổ sung: layoutProblems bỏ sót tràn ngang khi isMobile nới viewport — phát hiện qua ảnh chụp 390 px)

- 05-source/frontend/storage/package.json, 05-source/shared/schemas/package.json (bổ sung: "sideEffects": false — barrel storage kéo zod vào entry trang chủ, +30 KB)

## 1. Model
- [x] 1.1 parseNames, buildClass, toRoster
## 2. UI
- [x] 2.1 use-classes hook, form, card; app/repos.ts
- [x] 2.2 wire into classroom page + setup panel; i18n vi/en
## 3. Gate
- [x] 3.1 `pnpm check` + `pnpm test:devices` green (e2e: create class, reload, still selected)

## Phase log
- [x] plan · 2026-11-05 · paste-a-list editor (chosen) / row form / wait for Excel import
- [x] design · 2026-11-05 · pure model + hook + card/form, appRepos singleton, StudentPublic roster to host
- [x] test · 2026-11-05 · model (parse bullets/blank, duplicate given names, limits, even teams, StudentPublic roster) + e2e (create, reload keeps class, invalid list); red
- [x] build · 2026-11-05 · model (parse/build/toRoster), useClasses, form + card (export/import with File.size check + confirm overwrite, delete), appRepos, i18n vi/en; fixed pre-existing 16:9 stage overflow < 391 px and made layoutProblems catch it under isMobile (proved red without fix)
- [x] verify · 2026-11-05 · pnpm check 230/230, test:devices 57/57; screenshots 1280×720 + 390×844 reviewed
- [x] review · 2026-11-05 · security PASS (Lows fixed: safe download filename, file read once for overwrite, explicit team count parse, SEC-12 citation removed); perf PASS (fixed: roster reported only when class id/updatedAt changes → no game remount, stale refresh guard, roster card + Dexie/zod lazy chunk). Rejected: size-limit glob *.js — esbuild re-bundles the entry with all lazy chunks (141 KB/250 KB), per-file glob double-counts (989 KB). check 230, devices 57
- [x] ship · 2026-11-05 · archived
