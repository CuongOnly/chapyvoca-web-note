## Files
- 05-source/frontend/app-classroom/src/features/lesson-run/{question-deck.ts,question-card.tsx,model.ts,keys.ts,view.tsx,index.ts,test/model.dom.test.ts,test/deck.test.ts}
- 05-source/frontend/app-classroom/src/routes/classroom/{use-game.ts,classroom.css}, src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts
- 05-source/frontend/content/src/worker/run-import.ts (bổ sung: id câu hỏi sắp xếp được để giữ thứ tự trong file — e2e phát hiện thứ tự bị xáo)

## 1. Model
- [x] 1.1 question deck + lesson-run wiring (tests)
## 2. Stage
- [x] 2.1 question card (full/corner/answer, FLIP), next button, keys, loading from storage
## 3. Gate
- [x] 3.1 pnpm check, test:devices (e2e: import → next question → PageDown collapses → spin → judge → answer shown), screenshots

## Phase log
- [x] plan · 2026-11-05 · deck in lesson-run + stage card (chosen) / per-game questions / panel only
- [x] design · 2026-11-05 · see design.md
- [x] test · 2026-11-05 · deck states + question.shown, awards carry the shown question id + answer revealed, PageDown collapses the full question without reaching the game; red
- [x] build · 2026-11-05 · question deck (question.shown logged), lesson-run uses the shown question id + reveals the answer after judging, clicker Next collapses a full question, QuestionCard (full / corner / answer) with WAAPI FLIP, next-question button, questions loaded per session, sortable question ids keep file order
- [x] verify · 2026-11-05 · pnpm check 273/273, test:devices 66/66 (e2e: import → next question full → PageDown → corner, no spin → judge → answer "30"); screenshots presenting 1280×720
- [x] review · 2026-11-05 · self-review (subagents rate-limited): only transform/opacity animated (FLIP), reduced motion = final frame, keys swallowed only when the question is full or judging, events logged before display, positive-only scoring unchanged. FOLLOW-UP: rerun reviewers; KaTeX for tex prompts (ui-stage-components)
- [x] ship · 2026-11-05 · archived
