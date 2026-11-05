## Files
- 05-source/frontend/games/radar-spotlight/** (new)
- 05-source/frontend/engine-kit/src/fx/confetti.ts (moved from games/magic-wheel/src/scene/confetti.ts), engine-kit/src/index.ts
- 05-source/frontend/games/magic-wheel/src/{game.ts,scene/confetti.ts (removed)}
- 05-source/frontend/app-classroom/{package.json,src/host/registry.ts,src/routes/classroom/setup-panel.tsx,src/i18n/vi.json,src/i18n/en.json}
- .size-limit.json, pnpm-lock.yaml, 06-testing/20-e2e/classroom.e2e.devices.test.ts

## 1. Logic
- [ ] 1.1 sweep path + hop durations (property tests)
## 2. Scene + plugin
- [ ] 2.1 grid view, choreography, game lifecycle, i18n
- [ ] 2.2 confetti to engine-kit; registry
## 3. Gate
- [ ] 3.1 pnpm check, test:devices (e2e spotlight lands on decided student), screenshots

## Phase log
- [x] plan · 2026-11-05 · name grid + moving light (chosen) / dark overlay with hole / slot reel
- [x] design · 2026-11-05 · pure path, grid view, GSAP choreo, shared confetti
- [x] test · 2026-11-05 · path property tests (last = chosen, never earlier, no repeats, durations increasing), game dom tests (one draw per sweep, reduced instant, empty class, destroy mid-sweep); red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
