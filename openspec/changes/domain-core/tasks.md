## Files
- 05-source/shared/domain/src/fixed-point/fixed-point.ts, src/clock/clock.ts
- 05-source/shared/domain/src/rng/{splitmix32,seeded-rng,bounded-int}.ts
- 05-source/shared/domain/src/selection/{weighted-pick,mode.uniform,mode.balanced,mode.cycle,heat,selection-service}.ts
- 05-source/shared/domain/src/events/{hlc,event-log,replay}.ts
- 05-source/shared/domain/src/scoring/{award-policy,totals}.ts, src/index.ts
- 05-source/shared/domain/test/{rng,selection,selection.property,fairness.sim,events,scoring}.test.ts + test/harness.ts (replace skeletons), tsconfig.json (include test)
- 05-source/shared/schemas/src/event.schema.ts + test/event.test.ts (align points.awarded / answer.judged with contracts)
- 00-bootstrap/STATE.md (<= 3 lines)

## 1. Foundations
- [ ] 1.1 fixed-point, clock, splitmix32, seeded-rng, bounded-int
- [ ] 1.2 Check: rng tests (χ², determinism)
## 2. Selection
- [ ] 2.1 weighted-pick, modes uniform/balanced/cycle, heat
- [ ] 2.2 selection-service (decide → log draw.made → return)
- [ ] 2.3 Check: selection + property + fairness sim
## 3. Events + scoring
- [ ] 3.1 schema alignment; hlc, event-log, replay
- [ ] 3.2 award-policy, totals; index.ts
- [ ] 3.3 Check: `pnpm check`

## Phase log
- [x] plan · 2026-11-04 · scoped: rng/selection/events/scoring; answers/search/timing → domain-answers, turn machine → turn-flow, snapshots → storage-local
- [x] design · 2026-11-04 · interfaces per ALG id; schema payloads aligned with contracts (roles, verdict)
- [x] test · 2026-11-04 · rng (χ² n=7,41; determinism), selection (all spec scenarios), property (fast-check), fairness sim (10k sessions), events (HLC, dedupe, override fold), scoring (positive-only, rebound, undo); schema event payload tests aligned; 31 red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
