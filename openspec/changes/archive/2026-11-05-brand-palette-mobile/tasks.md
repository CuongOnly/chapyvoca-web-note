## Files
- 05-source/frontend/ui/src/tokens/{tokens.json,tokens.css,tokens.generated.ts}, 05-source/frontend/ui/src/styles/base.css, 05-source/frontend/ui/test/contrast.test.ts
- 05-source/frontend/engine-kit/src/motion/tokens.generated.ts (regenerated)
- 05-source/frontend/app-classroom/src/routes/classroom/classroom.css
- 05-source/frontend/games/magic-wheel/src/scene/{wheel-view.ts,wheel.css}
- 05-source/frontend/games/radar-spotlight/src/{game.ts,scene/grid-view.ts,scene/spotlight.css}
- 00-bootstrap/30-tools/db/db-ping.mjs, package.json (db:ping, pg dev dependency) — DB connectivity check requested in the same message

## Phase log
- [x] plan · 2026-11-05 · owner request: brand colours, no white, phone/tablet layout
- [x] design · 2026-11-05 · tokens from logo palette + portrait stage frames + overlay spacing via :has
- [x] test · 2026-11-05 · contrast suite asserts no white surface; device matrix + screenshots phone/tablet/desktop
- [x] build · 2026-11-05 · tokens from the logo palette (5 themes), gradient body/cards/stage, portrait stage frames, compact overlays, overlay spacing via :has, wheel .mw-body container fix, spotlight tall grid + width-aware text + ResizeObserver keeps the light on the chosen card (bug found on the phone screenshot)
- [x] verify · 2026-11-05 · pnpm check 284/284 (contrast incl. roles on raised surfaces, no white), JS 192.3/250 KB, test:devices 67/67 (D01–D11 layout checks); screenshots phone 390×844, tablet 768×1024, desktop 1280×800 for landing, wheel, spotlight
- [x] review · 2026-11-05 · self-review: static gradients only (no animated background), :has() fallback = previous layout, ResizeObserver disconnected via scope
- [x] ship · 2026-11-05 · archived
