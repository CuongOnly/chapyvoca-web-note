## Files
- 05-source/frontend/app-classroom/src/routes/classroom/{classroom-page,setup-panel,stage-area}.tsx, presentation.ts, classroom.css
- 05-source/frontend/app-classroom/src/routes/shared/locale-switch.tsx (moved from routes/console), routes/landing/landing-page.tsx (import path)
- 05-source/frontend/app-classroom/src/app/{app,router,shell-context}.tsx, src/main.tsx, src/i18n/{vi,en}.json
- removed: src/routes/console/console-page.tsx, src/routes/stage/stage-page.tsx, src/app/app.css stage rules
- 05-source/frontend/app-classroom/test/router.test.ts
- 06-testing/50-devices/landing.devices.test.ts (CTA waits for classroom-ready), 06-testing/50-devices/classroom.devices.test.ts (replaces console.devices.test.ts), 06-testing/20-e2e/classroom.e2e.devices.test.ts (replaces stage-sync)
- 01-design/10-architecture/ARCHITECTURE.md, 01-design/20-ui-ux/BRAND.md, 00-bootstrap/STATE.md
- .rulesync/rules/overview.md and generated AGENTS.md, CLAUDE.md, 05-source/frontend/app-classroom/AGENTS.md
- 09-docs/INDEX.md
- openspec/specs/single-page-classroom/spec.md (synced main spec)

## 1. Page
- [x] 1.1 router (classroom + redirects), shell-context single window
- [x] 1.2 classroom page, setup panel, stage area, presentation hook, CSS, i18n
- [x] 1.3 Check: `pnpm check` && `pnpm test:devices`; screenshots 390 / 1280 / full screen

## Phase log
- [x] plan · 2026-11-04 · owner chose public landing + single-page app (ADR-0014)
- [x] design · 2026-11-04 · in-page stage area + Fullscreen API (CSS fallback), redirects for /console and /stage, one-window shell
- [x] test · 2026-11-04 · classroom devices (14 viewports), e2e: present in one tab + F toggle, redirects /console /stage /app, en + prefs reload, reduced motion; router; red
- [x] build · 2026-11-04 · /lop-hoc single page (stage area + setup panel), Trình chiếu via Fullscreen API with CSS fallback, F toggles; /console /stage /app redirect; one-window shell; 55 device/e2e green; screenshots 1366/390/presenting checked (bar spacer fixed)
- [x] verify · 2026-11-04 · fresh clone + frozen install: check green (152), devices+e2e 55/55
- [x] review · 2026-11-04 · checklist clear; performance review PASS; aligned Files list with diff
- [x] ship · 2026-11-04 · delta spec synced and validated; archived after all workflow gates passed

## Accepted LOW findings (follow-ups, self-review by Claude)
- LOW | routes/classroom/presentation.ts | MOB / a11y | CSS fallback (iPhone Safari) does not lock page scroll behind the overlay; focus is not moved into the stage area on enter → fix with the GameHost (engine-core)
