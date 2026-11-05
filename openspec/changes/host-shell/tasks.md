## Files
- 05-source/frontend/app-classroom/{index.html, vite.config.ts, package.json, tsconfig.json}
- 05-source/frontend/app-classroom/src/main.tsx, src/app/app.tsx, src/routes/console/locale-switch.tsx, src/app/{router.tsx, error-boundary.tsx, shell-state.ts, shell-context.tsx, fonts.css, app.css}
- 05-source/frontend/app-classroom/src/routes/{home/home-page.tsx, console/console-page.tsx, stage/stage-page.tsx}, src/i18n/{vi,en}.json
- 05-source/frontend/app-classroom/public/{manifest.webmanifest, robots.txt, fonts/*.woff2}, 10-other/assets/LICENSES.md (fonts OFL)
- 05-source/frontend/app-classroom/test/{router,shell-state}.test.ts
- 05-source/frontend/engine-kit/src/bridge/stage-channel.ts, engine-kit/src/index.ts, engine-kit/test/bridge/stage-channel.test.ts
- 05-source/frontend/storage/src/preferences/{preferences,preferences.dexie,preferences.memory}.ts, storage/src/index.ts, storage/package.json, storage/test/preferences.dom.test.ts
- 00-bootstrap/30-tools/security/scan-bundle.mjs, 06-testing/60-repo-gates/scan-bundle.test.ts (hostile bundles generated in a temp dir, never committed — gitleaks)
- 06-testing/50-devices/{viewports.ts, serve-dist.ts, console.devices.test.ts}, 06-testing/50-devices/console-kit.devices.test.ts (use viewports.ts)
- 06-testing/20-e2e/stage-sync.e2e.devices.test.ts, vitest.config.ts (devices include 20-e2e/*.devices.test.ts)
- .size-limit.json (shell measured on dist), .gitignore (dist/, dist-sourcemaps/), eslint.config.js (vite.config tooling block), 05-source/frontend/{storage,app-classroom}/tsconfig.json
- package.json (dev, build, preview, security:scan-bundle; check = … + build + scan + size), versions.json (dexie, @types/react*), pnpm-lock.yaml, .github/workflows/ci.yml (SCAN_SECRET_VARS)
- openspec/changes/brand-chapyvoca/tasks.md (head/manifest/robots delivered here), 00-bootstrap/STATE.md (<= 3 lines)

## 1. Building blocks
- [x] 1.1 stage-channel.ts (+ toStudentPublic) and preferences (Dexie + memory)
- [x] 1.2 shell-state.ts, router.tsx; i18n keys
- [x] 1.3 Check: `pnpm test`

## 2. App
- [x] 2.1 vite.config.ts, index.html (brand head), manifest, robots, fonts
- [x] 2.2 main.tsx, shell-context, error-boundary, home/console/stage pages
- [x] 2.3 Check: `pnpm build` && `pnpm size`

## 3. Gates
- [x] 3.1 scan-bundle.mjs + hostile fixtures; CI env
- [x] 3.2 viewports.ts extract, serve-dist, console devices test, stage-sync e2e
- [x] 3.3 Check: `pnpm check` && `pnpm build && pnpm security:scan-bundle && pnpm test:devices`; screenshots 1280×720 / 1920×1080

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] design · 2026-11-04 · F0 scope (SPA + tiny router + stage channel + Dexie prefs + CSP + scan-bundle); GameHost/PWA/remote out
- [x] test · 2026-11-04 · stage-channel, preferences (memory+Dexie), shell-state, router, scan-bundle gate (4 hostile cases), console devices (14), stage-sync e2e (2); red as expected
- [x] build · 2026-11-04 · console+stage+home, stage channel, Dexie prefs, CSP meta, maps moved out of dist, scan-bundle; found+fixed stale-closure prefs bug; shell 96 KB; check + 32 device/e2e green; screenshots checked (stage duplicate mascot removed)
- [x] verify · 2026-11-04 · fresh clone + frozen install: check green (66 tests, build, scan clean, size 96 KB), devices+e2e 32/32, spec, agents, audit high=0 (1 moderate: minimatch dev-only, known)
- [x] review · 2026-11-04 · security PASS + perf PASS; fixed both HIGHs: scan-bundle now catches JWT/bearer/password assignments (+3 hostile cases), Chapy stops at once when OS reduced motion turns on mid-lesson (live matchMedia + CSS media gate, new e2e); LOWs fixed: localizer per locale, channel created+closed in one effect, unset SCAN_SECRET_VARS warn, env scan over all frontend packages incl. bracket access

## Accepted LOW findings (follow-ups)
- LOW | .github/workflows/ci.yml | SEC-10 | build job must map DATABASE_URL / BETTER_AUTH_SECRET secrets once the server exists (scan now warns when unset)
- LOW | app-classroom/src/app/app.css | PERF §2 | gate decor animation on data-quality="low" when the quality governor lands (engine-core)
- LOW | engine-kit/src/bridge/stage-channel.ts | SEC-03 | cap roster.set length (e.g. ≤ 200) — same-origin only, add with turn-flow
- LOW | brand | — | index.html canonical/og:url/JSON-LD still use placeholder https://chapyvoca.vn (set real domain before launch)
- [ ] ship
