# Tasks

## Files

- `00-bootstrap/30-tools/ui/build-chapy-art.mjs`
- `05-source/frontend/app-classroom/public/mascot/chapy/pose-*.svg` (generated output)
- `05-source/frontend/app-classroom/src/features/delight/chapy-poses.css` (generated output only)
- `05-source/frontend/app-classroom/src/features/delight/test/chapy-pose-palette.test.ts`
- `05-source/frontend/app-classroom/src/routes/home/learning-map.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site-footer.tsx`
- `05-source/frontend/app-classroom/src/features/delight/chapy.ts`
- `05-source/frontend/app-classroom/src/features/delight/delight.css`
- `05-source/frontend/app-classroom/src/features/delight/test/chapy-sleep-cue.dom.test.ts`

## 1. Map and meadow mascot poses

- [x] 1.1 Add source-color fallbacks in the pose SVG generator, regenerate the study/eating SVGs, and test both palettes; verify `pnpm exec node 00-bootstrap/30-tools/ui/build-chapy-art.mjs --check`.
- [x] 1.2 Use the reading pose on the map and the eating pose in the footer meadow; verify both component DOM tests pass with targeted Vitest.

## 2. Sleeping mascot cue

- [x] 2.1 Show decorative “Z Z Z Z” above the existing mascot only during sleep, with static text under reduced motion; the targeted sleep-cue DOM tests pass.

## 3. Integration

- [x] 3.1 Run `pnpm check` and inspect the home arena plus sleeping mascot at phone and desktop widths.

## Phase log

- [x] plan · 2026-11-17 · M; reuse local Chapy pose artwork and add a sleep cue
- [x] design · 2026-11-17 · scope refined to learning-map/footer poses; preserve the roaming mascot
- [x] test · 2026-11-17 · three DOM test files; targeted run produced four expected failures for missing pose images and sleep cue
- [x] build · 2026-11-18 · SVG palette check; targeted tests 6/6; pnpm check 607/607; desktop/mobile screenshots confirm map/footer poses and roaming mascot
- [x] owner review · 2026-11-18 · map/footer pose images were broken and ugly → reverted to /brand/chapy-256.webp; × hides Chapy only until reload
- [ ] verify
- [ ] review
- [ ] ship
