## Files
- 05-source/frontend/app-classroom/{vite.config.ts,package.json,tsconfig.json,src/main.tsx,src/app/pwa.ts,src/routes/shared/update-chip.tsx,src/routes/classroom/classroom-page.tsx,src/routes/classroom/classroom.css,src/i18n/vi.json,src/i18n/en.json}
- versions.json, pnpm-lock.yaml
- 06-testing/20-e2e/offline.e2e.devices.test.ts (new)
- 06-testing/50-devices/serve-dist.ts

## 1. Build
- [ ] 1.1 VitePWA generateSW + prompt registration (lazy)
## 2. UI
- [ ] 2.1 update chip + i18n
## 3. Gate
- [ ] 3.1 e2e offline reload + wheel mounts offline; pnpm check; screenshots

## Phase log
- [x] plan · 2026-11-05 · vite-plugin-pwa prompt (chosen) / hand-written SW / autoUpdate
- [x] design · 2026-11-05 · generateSW precache + lazy registerSW store + update chip
- [x] test · 2026-11-05 · e2e: offline-ready chip, offline reload shows classroom, wheel chunk loads from cache, landing offline; red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
