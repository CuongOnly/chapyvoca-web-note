## Why
Questions are now saved on the device, but turns still use "oral" questions. GAME-DESIGN-RULES keeps "ask first, call after": the whole class thinks before a name is called, then the answer and explanation are shown.

## Options
1. **Question deck in lesson-run + stage card (chosen).** Host-owned (ARCHITECTURE §6: host supplies questions), works with every game, judgement uses the real question id.
2. Each game renders questions through ctx.questions: duplicated UI per game, contract unchanged but games grow.
3. Show questions only on the teacher panel: the class cannot read them.

## What Changes
- lesson-run: question deck (next → full card, Next → corner chip, after judging → answer + explanation), `question.shown` logged, awards use the shown question id.
- Stage: big question card (prompt + options), FLIP move to the corner (transform only), answer reveal; "Next question" button; clicker Next collapses the card.
- Questions loaded from IndexedDB when a game starts.

## Out of scope
KaTeX/LaTeX rendering (ui-stage-components), per-game question rules, filtering by grade/subject.

## Impact
app-classroom only. Standards: UX-01..03, rule 1, rule 6, rule 8, PERFORMANCE §4.
