## Why
Game 3 of GAME-DESIGN-RULES §6: a team activity that practises matching (formula ↔ name, word ↔ meaning) and uses typed `pairs` questions, so teachers' imported content becomes play.

## What Changes
- Importer reads "ghép cặp" rows (`trái = phải; …`, `=>`, `→`).
- Host gives games a real QuestionProvider from the question bank (loaded before a question game mounts); games that ask their own questions get no overlay "next question" deck.
- New game `alchemist-match` (DOM + GSAP): board decided first (unbiased shuffle on ctx.rng), tap-tap matching, fuse/shake choreography, team turns, +10 positive-only per finished board.

## Options
1. Tap-tap matching (chosen) — works with touch boards, mouse, keyboard; no drag library (MOTION-MEDIA lowest rung).
2. Drag and drop (dnd-kit) — new runtime dependency, harder on old interactive boards.

## Impact
Specs: new `game-alchemist-match`; content importer gains a kind. Budgets: game chunk 32 KB gzip (limit 45).
