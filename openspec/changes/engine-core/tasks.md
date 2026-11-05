## Files
- 05-source/frontend/engine-kit/src/scope/scope.ts, src/scheduler/frame-loop.ts
- 05-source/frontend/engine-kit/src/quality/{quickselect,frame-sampler,governor,probe}.ts
- 05-source/frontend/engine-kit/src/motion/{easings,tokens.generated,animate,presets}.ts, src/fx/particle-pool.ts, src/index.ts
- 00-bootstrap/30-tools/ui/build-tokens.mjs (also emits engine-kit motion tokens)
- 05-source/frontend/engine-kit/test/{scope.dom,frame-loop,quality,motion.dom,particle-pool}.test.ts (scope.dom replaces skeleton)
- .size-limit.json (engine core budget), eslint.config.js (no-param-reassign allows Canvas `ctx`), 00-bootstrap/STATE.md (<= 3 lines)

## 1. Core
- [x] 1.1 scope + frame loop
- [x] 1.2 quickselect, sampler, governor, probe
- [x] 1.3 motion tokens (generated), easings, animate, presets
- [x] 1.4 particle pool
- [x] 1.5 Check: `pnpm check`

## Phase log
- [x] plan · 2026-11-04 · scope/frame-loop/quality/motion/particles; asset loader → engine-audio, GameHost → game-host
- [x] design · 2026-11-04 · interfaces per ALG-12/13; motion tokens generated from tokens.json (engine-kit cannot import ui)
- [x] test · 2026-11-04 · scope leak (20× mount/destroy), frame loop idle/priority, quickselect property, sampler p95, governor hysteresis, probe, motion reduced + tokens, particle pool; red
- [x] build · 2026-11-04 · scope (ledger, idempotent, parent abort), single frame loop (injectable onError), quickselect/sampler/governor (no warm-up: hold filters spikes)/probe, generated motion tokens, WAAPI animate + presets, SoA particle pool; minimal ports (Cancellable, ParticleCanvas) instead of casts; check green (169)
- [ ] verify
- [ ] review
- [ ] ship
