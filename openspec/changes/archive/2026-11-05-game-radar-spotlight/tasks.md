## Files
- 05-source/frontend/games/radar-spotlight/** (new)
- 05-source/frontend/engine-kit/src/fx/confetti.ts (moved from games/magic-wheel/src/scene/confetti.ts), engine-kit/src/index.ts
- 05-source/frontend/games/magic-wheel/src/{game.ts,scene/confetti.ts (removed)}
- 05-source/frontend/app-classroom/{package.json,src/host/registry.ts,src/routes/classroom/setup-panel.tsx,src/i18n/vi.json,src/i18n/en.json}
- 05-source/frontend/app-classroom/src/routes/classroom/classroom.css (bổ sung: thanh chấm gọn ở góc phải dưới — ảnh chụp cho thấy nó che thẻ kết quả)
- .size-limit.json, pnpm-lock.yaml, 06-testing/20-e2e/classroom.e2e.devices.test.ts

## 1. Logic
- [x] 1.1 sweep path + hop durations (property tests)
## 2. Scene + plugin
- [x] 2.1 grid view, choreography, game lifecycle, i18n
- [x] 2.2 confetti to engine-kit; registry
## 3. Gate
- [x] 3.1 pnpm check, test:devices (e2e spotlight lands on decided student), screenshots

## Phase log
- [x] plan · 2026-11-05 · name grid + moving light (chosen) / dark overlay with hole / slot reel
- [x] design · 2026-11-05 · pure path, grid view, GSAP choreo, shared confetti
- [x] test · 2026-11-05 · path property tests (last = chosen, never earlier, no repeats, durations increasing), game dom tests (one draw per sweep, reduced instant, empty class, destroy mid-sweep); red
- [x] build · 2026-11-05 · sweep path + hop durations, grid view (cols by class size, result in the top bar), GSAP sweep (squash at each stop, back.out lock-on), chosen lift + wobble, others dim, confetti moved to engine-kit fx (wheel uses it too), registry + i18n; judge bar made compact (bottom-right) after screenshots showed it covering results
- [x] verify · 2026-11-05 · pnpm check 259/259, spotlight chunk 31.98 KB (GSAP shared with wheel; web app 196.5 KB/250), test:devices 63/63 (e2e: 30 names, light stops on the decided card); screenshots 1280×720, 1920×1080 presenting
- [x] review · 2026-11-05 · self-review (subagents rate-limited) applying wheel review rules: only transform/opacity animated, bounded tweens inside one timeline per sweep, layout read once per spin, reduced = CSS classes only, gsap.context reverted on destroy, names via textContent. FOLLOW-UP: rerun perf/security reviewers
- [x] ship · 2026-11-05 · archived
