# Tasks

## Files

- `05-source/frontend/app-classroom/src/routes/home/home-page.tsx`
- `05-source/frontend/app-classroom/src/routes/home/home.css`

## Tasks

### Home learning layout

- [x] Put the map and interactive study board in equal-width columns on desktop; place the game arena across the next row.
- [x] Keep a single-column stack on narrow screens and preserve card content without horizontal overflow.
- [x] Show all 12 game cards in one compact horizontal row; allow horizontal scrolling on narrow screens.
- [x] Run `pnpm check` (601 tests passed; typecheck, lint, boundaries, build, bundle scan and size budgets passed on the escalated rerun).

## Phase log

- [x] plan · 2026-11-17 · S layout-only change; preserve mobile stacking and existing card content
- [x] build · 2026-11-17 · grid structure changed; `pnpm check` passed on rerun
- [x] build · 2026-11-17 · arena cards compacted into a single horizontal row; verification pending
- [ ] verify
