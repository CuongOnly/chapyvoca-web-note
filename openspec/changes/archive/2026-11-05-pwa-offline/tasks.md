## Files
- 05-source/frontend/app-classroom/{vite.config.ts,package.json,tsconfig.json,src/main.tsx,src/app/pwa.ts,src/routes/shared/update-chip.tsx,src/routes/classroom/classroom-page.tsx,src/routes/classroom/classroom.css,src/i18n/vi.json,src/i18n/en.json}
- versions.json, pnpm-lock.yaml
- 06-testing/20-e2e/offline.e2e.devices.test.ts (new)
- 06-testing/50-devices/serve-dist.ts
- .dependency-cruiser.cjs (bổ sung: bỏ qua module ảo virtual:pwa-register)

## 1. Build
- [x] 1.1 VitePWA generateSW + prompt registration (lazy)
## 2. UI
- [x] 2.1 update chip + i18n
## 3. Gate
- [x] 3.1 e2e offline reload + wheel mounts offline; pnpm check; screenshots

## Phase log
- [x] plan · 2026-11-05 · vite-plugin-pwa prompt (chosen) / hand-written SW / autoUpdate
- [x] design · 2026-11-05 · generateSW precache + lazy registerSW store + update chip
- [x] test · 2026-11-05 · e2e: offline-ready chip, offline reload shows classroom, wheel chunk loads from cache, landing offline; red
- [x] build · 2026-11-05 · VitePWA generateSW (precache js/css/html/fonts/images/manifest, navigateFallback /index.html, /api denied, outdated caches cleaned, no SW source maps), lazy registerSW store + UpdateChip, dependency-cruiser ignores virtual:pwa-register
- [x] verify · 2026-11-05 · pnpm check 252/252, scan-bundle 42 files clean, web app 194.8 KB/250 KB; test:devices 62/62 incl. offline e2e (reload offline, wheel chunk from cache, landing offline)
- [x] review · 2026-11-05 · self-review (subagents rate-limited): prompt update only (no reload mid-lesson), precache revisioned per build, same-origin SW under existing CSP worker-src self, no S1 cached (no API responses cached; /api denied from navigation fallback). FOLLOW-UP: rerun security/perf reviewers
- [x] ship · 2026-11-05 · archived
