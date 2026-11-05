## Files
- 05-source/frontend/app-classroom/src/features/lesson-run/{question-deck.ts,question-card.tsx,model.ts,keys.ts,view.tsx,index.ts,test/model.dom.test.ts,test/deck.test.ts}
- 05-source/frontend/app-classroom/src/routes/classroom/{use-game.ts,classroom.css}, src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts

## 1. Model
- [ ] 1.1 question deck + lesson-run wiring (tests)
## 2. Stage
- [ ] 2.1 question card (full/corner/answer, FLIP), next button, keys, loading from storage
## 3. Gate
- [ ] 3.1 pnpm check, test:devices (e2e: import → next question → PageDown collapses → spin → judge → answer shown), screenshots

## Phase log
- [x] plan · 2026-11-05 · deck in lesson-run + stage card (chosen) / per-game questions / panel only
- [x] design · 2026-11-05 · see design.md
- [x] test · 2026-11-05 · deck states + question.shown, awards carry the shown question id + answer revealed, PageDown collapses the full question without reaching the game; red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
