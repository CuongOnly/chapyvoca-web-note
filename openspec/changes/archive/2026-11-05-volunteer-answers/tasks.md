## Files
- 05-source/frontend/app-classroom/src/features/lesson-run/{model.ts,participation.ts,participation-view.tsx,index.ts,test/model.dom.test.ts}
- 05-source/frontend/app-classroom/src/features/lesson-recap/{model.ts,view.tsx,index.ts,test/model.test.ts}
- 05-source/frontend/app-classroom/src/routes/classroom/{classroom-page.tsx,setup-panel.tsx,classroom.css}, src/i18n/{vi,en}.json
- 06-testing/20-e2e/volunteer.e2e.devices.test.ts

## 1. Model
- [x] 1.1 participation fold (called / volunteered / correct per student, O(1) per event); volunteer tiles = least-called first (≤ 6)
- [x] 1.2 volunteer(student): logs hand.raised and opens the turn directly in judging (no reveal gap, so Next never reaches the game); award keeps role primary (contracts frozen), hand.raised marks the volunteer
## 2. Recap
- [x] 2.1 lesson-recap: team totals, who was called + positive tags only (volunteered, correct, first time), not-called list for next time
## 3. UI
- [x] 3.1 Volunteers card in the setup panel (never projected), tiles ≥ 56 px with text mark on the selected tile; recap in a native <dialog>
## 4. Checks
- [x] 4.1 unit (tile + Next = one hand.raised + one answer.judged correct; fairness order; recap tags) and e2e on the real build; screenshots 390 px

## Phase log
- [x] plan · 2026-11-04 · stub proposal
- [x] design · 2026-11-05 · volunteer = hand.raised + immediate judging; recap from an incremental fold; contribution tags positive only
- [x] test · 2026-11-05 · model + recap unit tests, volunteer e2e
- [x] build · 2026-11-05
- [x] verify · 2026-11-05 · pnpm check 363, test:devices 70, screenshot review (fixed tap-then-Next race, team colours, badge wrapping)
- [x] review · 2026-11-05 · self-review (no S1, no network, no new dependency; dialog animates transform/opacity only and honours reduced motion)
- [x] ship · 2026-11-05 · merged
