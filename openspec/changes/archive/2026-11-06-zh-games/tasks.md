## Files
- 05-source/frontend/app-classroom/src/features/zh-arcade/{arcade-logic,arcade-kit,match-game,race-game,pinyin-game,bubble-game,index}.ts, arcade-games.css, test/arcade-logic.test.ts
- 05-source/frontend/app-classroom/src/routes/arcade/{arcade-page.tsx,arcade.css}, app/{app,router}.tsx, i18n/{vi,en}.json
- 06-testing/20-e2e/zh-games.e2e.devices.test.ts

## 1. Build
- [x] 1.1 pure rules + tests (fast-check: one right answer of 4 distinct, deterministic per seed)
- [x] 1.2 4 games on Kit + /tro-choi page
## 2. Checks
- [x] 2.1 e2e: each game to its result, +50 XP shown in chip, stage removed on leave, 360 px layout; screenshots

## Phase log
- [x] plan · 2026-11-06 · in the owner-approved program plan
- [x] design · 2026-11-06 · imperative modules + shared Kit
- [x] test · 2026-11-06
- [x] build · 2026-11-06
- [x] verify · 2026-11-06 · pnpm check 408, test:devices 84; CSS car (emoji too small on Windows), bubble clock repaint on hit
- [x] review · 2026-11-06 · perf PASS; Mediums fixed (speech stops on leave, Kit pauses timers + WAAPI when the tab is hidden, quiet mode = static bubbles/no car transition), Lows fixed (pop from current position, old rises cancelled, timer bar WAAPI without reflow, one layout read per question)
- [x] ship · 2026-11-06 · merged
