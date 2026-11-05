## Files
- 05-source/shared/domain/{src/turn/turn-machine.ts,src/turn/turn-policy.ts,src/index.ts,test/turn-machine.test.ts,package.json}; versions.json; pnpm-lock.yaml
- 05-source/frontend/app-classroom/src/host/context-factory.ts
- 05-source/frontend/app-classroom/src/features/lesson-run/{index.ts,model.ts,keys.ts,view.tsx,test/model.test.ts}
- 05-source/frontend/app-classroom/src/routes/classroom/{use-game.ts,stage-area.tsx,classroom-page.tsx,classroom.css}
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts
- .size-limit.json, 05-source/shared/domain/package.json (bổ sung: domain sideEffects false + mục size riêng cho máy lượt kèm xstate 13,3 KB)
- 05-source/shared/domain/src/turn/turn-runner.ts (bổ sung: app không import xstate trực tiếp)

## 1. Domain
- [x] 1.1 turn-policy + turn-machine (SimulatedClock tests)
## 2. Host
- [x] 2.1 onDraw in context-factory; lesson-run model + keys (unit tests)
- [x] 2.2 JudgeBar + Scoreboard on stage, persistence, i18n
## 3. Gate
- [x] 3.1 pnpm check, test:devices (e2e judge by PageDown, timeout), screenshots

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] plan · 2026-11-05 · XState machine in domain + host lesson-run (chosen) / app reducer / per-game judging; approved in plan mode
- [x] design · 2026-11-05 · see design.md (approved plan)
- [x] test · 2026-11-05 · turn machine with SimulatedClock: timeouts, REVEALED, judge keys, SKIP, overlapping draw, property (points ≥ 0, never stuck); red
- [x] build · 2026-11-05 · turn machine + policy + runner (domain, xstate 5.33.3), onDraw hook, lesson-run model (incremental totals, oral question ids), clicker keys swallowed only while judging, JudgeBar + Scoreboard on stage (WAAPI pop, CSS timer/plus), events persisted to IndexedDB; domain sideEffects false
- [x] verify · 2026-11-05 · pnpm check 252/252 (size: domain core 2.67 KB, turn 13.3 KB), test:devices 61/61 (e2e: PageDown judges without a second spin, events saved, team chip +10); screenshots 1280×720 + 1920×1080 presenting
- [x] review · 2026-11-05 · security-reviewer + perf-reviewer stopped (account 5-hour limit) → self-review: fixed Enter/Space on a focused judge-bar button being taken as "correct" (only judge-bar buttons self-handle; focused Spin button still judges, never re-spins), notify on award. Checked: positive-only (checkAward, POINTS ≥ 0), events schema-valid (oral-<drawId> ids), only StudentPublic, listeners/actor/persist released on stop, CSS timer/plus transform+opacity only. FOLLOW-UP: rerun both reviewers on this diff when the limit resets; scores reset when another game is picked (session per mount) → lesson session in a later change. check 252, devices 61
- [x] ship · 2026-11-05 · archived
