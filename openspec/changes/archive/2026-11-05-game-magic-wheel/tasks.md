## Files
- 05-source/frontend/games/magic-wheel/** (src/{index,manifest,game}.ts, src/logic/wheel-math.ts, src/scene/{wheel-view.ts,choreo.ts,wheel.css}, src/i18n/{vi,en}.json, test/*)
- 05-source/frontend/games/magic-wheel/package.json (gsap 3.15.0)
- versions.json, pnpm-lock.yaml
- 05-source/frontend/app-classroom/src/host/registry.ts, src/routes/classroom/use-game.ts, src/routes/classroom/setup-panel.tsx, src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts

(bổ sung: use-game.ts đã có trong Files — sửa đồng hồ HLC dùng Date.now(), e2e phát hiện draw.made bị từ chối)

## 1. Logic
- [x] 1.1 wheel-math + property tests
## 2. Scene
- [x] 2.1 SVG view, CSS, GSAP choreography (anticipation, spin, flapper, settle, reveal, confetti)
## 3. Plugin
- [x] 3.1 manifest, game lifecycle, keyboard/clicker, reduced motion, destroy
- [x] 3.2 registry + game messages merged into localizer
## 4. Gate
- [x] 4.1 pnpm check, test:devices (e2e: pick wheel, spin, name shown), screenshots

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] plan · 2026-11-05 · SVG + GSAP timeline (chosen) / WAAPI only / canvas
- [x] design · 2026-11-05 · pure wheel math, view/choreo split, registry returns messages, gsap 3.15.0
- [x] test · 2026-11-05 · wheel-math property tests (landing + overshoot inside slice, pickSlices), game dom tests (one draw per spin, no double draw, empty class, reduced motion no tween, destroy mid-spin, 20× no window listeners); red
- [x] build · 2026-11-05 · wheel math, SVG view (HTML layers rotate on GPU), GSAP choreo (wind-up squash, elastic release, power4 spin, flapper kicks per slice, overshoot settle, card pop + text squash, hub pop), confetti via engine-kit pool, registry + game messages; fixed: keep() overwrote timeline onComplete (dom test added), event-log HLC clock now Date.now() (e2e: draw.made rejected)
- [x] verify · 2026-11-05 · pnpm check 242/242, test:devices 59/59 (e2e: lands on decided student, quiet = instant); screenshots 1280×720, 1920×1080 presenting reviewed
- [x] review · 2026-11-05 · security PASS (fixed: game dictionaries limited to game.* keys, app merged last; GSAP license check recorded); perf BLOCK → fixed: winner glow is an overlay animating opacity (no disc repaint), one reusable pointer kick tween (≤ 16/s), rim lights as opacity overlays, confetti backing size capped per tier + resized only on change, idle sway off on low tier/reduced and on quality change, pause freezes CSS + confetti, data-reduced refreshed each spin, size-limit for the game = 45 KB (33.8 KB). check 242, devices 59
- [x] ship · 2026-11-05 · archived
