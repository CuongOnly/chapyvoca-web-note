## Files
- 05-source/frontend/games/magic-wheel/src/{game.ts,scene/choreo.ts,scene/wheel-view.ts,scene/wheel.css}

## 1. Build
- [x] 1.1 spotlight layer (dim + 2 beams) in the view, prelude + lightsOut in choreo, grade-band prelude lengths, low tier/calm skip
## 2. Checks
- [x] 2.1 wheel DOM tests (decided student revealed, no tween in reduced, destroy mid-spin clean), conformance 24, test:devices 84, screenshots (prelude / done)

## Phase log
- [x] plan · 2026-11-06 · owner request (suspense spotlights)
- [x] design · 2026-11-06
- [x] build · 2026-11-06
- [x] verify · 2026-11-06 · fixed: wheel z-index covered the "next question" button → isolation on .mw
- [x] review · 2026-11-06 · perf PASS; MED fixed (beams fade at spin start, only the dim stays), tremble ends on angle. Follow-ups (Low): drumroll length vs prelude, tier drop mid-prelude
- [x] ship · 2026-11-06 · merged
