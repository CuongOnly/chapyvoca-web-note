# Tasks

## Files

- `05-source/shared/schemas/src/api/billing/get-billing-plans.contract.ts` (existing working-tree compatibility change; retain)
- `05-source/frontend/app-classroom/src/routes/checkout/checkout-page.tsx`
- `05-source/frontend/app-classroom/src/routes/checkout/i18n/vi.json`
- `05-source/frontend/app-classroom/src/routes/checkout/i18n/en.json`
- `05-source/frontend/app-classroom/src/routes/home/study-board.tsx`
- `05-source/frontend/app-classroom/src/routes/shared/locked-help.tsx` (new)
- `05-source/frontend/app-classroom/src/routes/shared/locked-help.css` (new)
- `05-source/frontend/app-classroom/src/routes/learn/learn.css` (move lock-help styles)
- `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx`
- `05-source/frontend/app-classroom/src/i18n/vi.json`
- `05-source/frontend/app-classroom/src/i18n/en.json`
- `06-testing/20-e2e/checkout.e2e.devices.test.ts`
- `06-testing/20-e2e/zh-learning.e2e.devices.test.ts`

## Tasks

### Checkout plan compatibility and retry

- [x] Keep `firstPriceVnd` defaulting to `null` when omitted by an older server; regression case confirms base prices display.
- [x] Keep the plan request public and add a retry action after a failed response; retain abort-on-unmount behavior and do not expose raw error details.
- [x] Add Vietnamese and English i18n labels for retry.
- [x] Extend checkout device coverage: a signed-in learner sees plans after retry without another Google sign-in.
- [x] Run `pnpm.cmd exec vitest run --reporter=dot 06-testing/20-e2e/checkout.e2e.devices.test.ts 06-testing/20-e2e/zh-learning.e2e.devices.test.ts`.

### HSK lock guidance and neutral error copy

- [x] Replace home board lesson error copy in Vietnamese and English with wording that does not presume connectivity.
- [x] Move `LockedHelp` into `shared/locked-help.tsx`; reuse it in Learn and on the home board when selected content errors at a locked level.
- [x] Keep the unlock CTA routed to `/mua-goi`; an entitled learner with a load failure sees no purchase prompt.
- [x] Extend Chinese learning device coverage for locked HSK 6 on the home board and verify the CTA opens `/mua-goi`.
- [x] Smoke-load `/` and `/hoc` to catch lazy-chunk cycles.
- [x] Run `pnpm check`.

### Spec and workflow gates

- [x] Run `pnpm spec:validate` (59/59 passed).
- [x] Run `pnpm check` (118 test files, 575 tests passed; build, bundle scan, and size budgets passed).
- [x] Run checkout device E2E with screenshots (5/5 passed); visually inspected the 1280 px plan view and 360 px mobile flows.
- [x] Record the `pnpm agents:check` result: failed because `rulesync generate` would remove seven pre-existing untracked `.agents/skills/*` directories; preserved those directories and did not run the destructive sync.
- [x] Complete remaining workflow review and ship steps. (2026-11-30: code đã có trên main, gates xanh — đóng hồ sơ)

## Phase log

- [x] plan · 2026-11-17 · confirmed public pricing request is login-independent; selected retry + shared locked HSK guidance
- [x] design · 2026-11-17 · reuse validated billing client, neutral load errors, and extracted LockedHelp
- [x] test · 2026-11-17 · 3 E2E regression cases now fail at the expected UI gaps (missing price retry and network-blaming HSK load copy); spec validation passes 59/59
- [x] build · 2026-11-17 · checkout retry, old-plan compatibility, neutral error copy and HSK 6 purchase CTA implemented; 16 E2E passed and `pnpm check` passed
- [x] verify · 2026-11-17 · spec 59/59, check 575/575, checkout E2E 5/5, screenshot inspected; agents:check blocked by seven pre-existing skill directories that sync would delete, preserved for owner data safety


