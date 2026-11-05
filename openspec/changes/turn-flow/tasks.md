## Files
- 05-source/shared/domain/{src/turn/turn-machine.ts,src/turn/turn-policy.ts,src/index.ts,test/turn-machine.test.ts,package.json}; versions.json; pnpm-lock.yaml
- 05-source/frontend/app-classroom/src/host/context-factory.ts
- 05-source/frontend/app-classroom/src/features/lesson-run/{index.ts,model.ts,keys.ts,view.tsx,test/model.test.ts}
- 05-source/frontend/app-classroom/src/routes/classroom/{use-game.ts,stage-area.tsx,classroom-page.tsx,classroom.css}
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts

## 1. Domain
- [ ] 1.1 turn-policy + turn-machine (SimulatedClock tests)
## 2. Host
- [ ] 2.1 onDraw in context-factory; lesson-run model + keys (unit tests)
- [ ] 2.2 JudgeBar + Scoreboard on stage, persistence, i18n
## 3. Gate
- [ ] 3.1 pnpm check, test:devices (e2e judge by PageDown, timeout), screenshots

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] plan · 2026-11-05 · XState machine in domain + host lesson-run (chosen) / app reducer / per-game judging; approved in plan mode
- [x] design · 2026-11-05 · see design.md (approved plan)
- [x] test · 2026-11-05 · turn machine with SimulatedClock: timeouts, REVEALED, judge keys, SKIP, overlapping draw, property (points ≥ 0, never stuck); red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
