# Tasks

## Files

- `05-source/frontend/app-classroom/vite.config.ts`

## Tasks

### Dev-server port fallback

- [x] Allow Vite dev to move to the next available port when 5173 is busy; keep the API proxy unchanged.
- [ ] Verify Vite reports the fallback port and the classroom loads there.
- [x] Run `pnpm check` (601 tests passed; typecheck, lint, boundaries, build, bundle scan and size budgets passed).

## Phase log

- [x] plan · 2026-11-17 · S fix; reproduced cause in `vite.config.ts`: `strictPort: true` exits when 5173 is occupied; no product spec change
- [x] build · 2026-11-17 · dev `strictPort` disabled; `pnpm check` passed
- [ ] verify
