## Files
- schemas: zh/career-pack.schema.ts, index.ts; content: zh/load-pack.ts (careers, career)
- app-classroom: routes/careers/{careers-page,career-lesson}.tsx + careers.css, routes/learn/learn-page.tsx (card + chip), app/{router,app}.tsx, routes/site/{site-nav.ts,site-icons.tsx}, i18n, vite.config.ts (careers in zone-learn; arcade-logic out of zone-arcade)
- data: public/packs/zh/careers/{index,ban-hang}.json
- tests: 06-testing/60-repo-gates/zh-careers.test.ts, 06-testing/20-e2e/careers.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-09 · reference himichinese.com; careers first (owner fills data later); header menu unchanged
- [x] design · 2026-11-09 · static packs + Zod; slug-checked file names
- [x] test · 2026-11-09 · repo gate validates every career pack; e2e learn → careers → lesson → quiz +40 XP; 360 px
- [x] build · 2026-11-09 · fixed a circular chunk (zone-learn ↔ zone-arcade via arcade-logic) that blanked /hoc
- [x] verify · 2026-11-09 · pnpm check 452, devices 100, js-budget shell 244.6/250 · zone 21.0/120, screenshots 1280/390
- [x] review · 2026-11-09 · self-review: data-only static packs, no new endpoints/storage; no reviewer agent needed
- [ ] follow-up · roadmap items 1–5 in proposal; move zone i18n strings out of the shell chunk (headroom 5.4 KB)
- [x] ship · 2026-11-09 · merged
