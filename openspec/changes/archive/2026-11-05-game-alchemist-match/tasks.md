## Files
- 05-source/frontend/content/src/importers/questions.importer.ts, test/import.test.ts; 06-testing/40-fixtures/synthetic/questions-pairs.csv
- 05-source/frontend/app-classroom/src/host/{question-provider.ts,context-factory.ts,registry.ts}, routes/classroom/use-game.ts, i18n/{vi,en}.json, package.json
- 05-source/frontend/games/alchemist-match/** (manifest, logic/board, scene/{board-view,choreo,match.css}, game, i18n, tests)
- .size-limit.json; 06-testing/20-e2e/alchemist-match.e2e.devices.test.ts

## 1. Content
- [x] 1.1 importer "ghép cặp" (= with spaces, =>, →; 2–12 pairs; TeX kept)
## 2. Host
- [x] 2.1 QuestionProvider from the bank (filter by kind/difficulty/exclude, rotation); question games mount after the bank loads and get no overlay deck
## 3. Game
- [x] 3.1 board decided first (unbiased bag draw on ctx.rng), tap-tap matching, team turns, +10 per finished board, positive-only
- [x] 3.2 GSAP enter/fuse/shake (transform/opacity, one context, reduced = none), confetti, container-query layout, flasks ≥ 56 px, ✓ mark (not colour only)
## 4. Checks
- [x] 4.1 unit (permutation property with fast-check, match state), DOM (award once, miss costs nothing, empty state, destroy cleans up), e2e (import → play → +10), screenshots 390/768/1280/1920 + presentation

## Phase log
- [x] plan · 2026-11-05 · tap-tap chosen over drag (no new dependency)
- [x] design · 2026-11-05 · host QuestionProvider; game owns its questions
- [x] test · 2026-11-05
- [x] build · 2026-11-05
- [x] verify · 2026-11-05 · pnpm check 368, test:devices 72, size 32 KB/45 KB, screenshots fixed overlay overlap + projector scale
- [x] review · 2026-11-05 · perf-reviewer BLOCK → fixed (low tier skips choreo, no permanent will-change, gsap context reset per board, fuse measured with offsets before DOM writes, bank preloaded in parallel with a 1.5 s cap) → re-review PASS; Low fixed (New board stays enabled after a slow bank)
- [x] ship · 2026-11-05 · merged
