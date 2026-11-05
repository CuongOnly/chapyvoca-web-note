## Files
- 05-source/frontend/games/magic-wheel/** (src/{index,manifest,game}.ts, src/logic/wheel-math.ts, src/scene/{wheel-view.ts,choreo.ts,wheel.css}, src/i18n/{vi,en}.json, test/*)
- 05-source/frontend/games/magic-wheel/package.json (gsap 3.15.0)
- versions.json, pnpm-lock.yaml
- 05-source/frontend/app-classroom/src/host/registry.ts, src/routes/classroom/use-game.ts, src/routes/classroom/setup-panel.tsx, src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts

## 1. Logic
- [ ] 1.1 wheel-math + property tests
## 2. Scene
- [ ] 2.1 SVG view, CSS, GSAP choreography (anticipation, spin, flapper, settle, reveal, confetti)
## 3. Plugin
- [ ] 3.1 manifest, game lifecycle, keyboard/clicker, reduced motion, destroy
- [ ] 3.2 registry + game messages merged into localizer
## 4. Gate
- [ ] 4.1 pnpm check, test:devices (e2e: pick wheel, spin, name shown), screenshots

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] plan · 2026-11-05 · SVG + GSAP timeline (chosen) / WAAPI only / canvas
- [x] design · 2026-11-05 · pure wheel math, view/choreo split, registry returns messages, gsap 3.15.0
- [x] test · 2026-11-05 · wheel-math property tests (landing + overshoot inside slice, pickSlices), game dom tests (one draw per spin, no double draw, empty class, reduced motion no tween, destroy mid-spin, 20× no window listeners); red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
