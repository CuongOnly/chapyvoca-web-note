## Files
- 05-source/frontend/app-classroom/src/features/lesson-run/{model,answer-pick,lesson-options,question-card,view,options-view,index}.ts(x), test/pick-first.dom.test.ts
- 05-source/frontend/app-classroom/src/routes/classroom/{setup-panel.tsx,use-game.ts,classroom.css}, src/i18n/{vi,en}.json
- 05-source/shared/domain/src/turn/turn-runner.ts, 05-source/frontend/storage/src/preferences/preferences.ts
- 00-bootstrap/30-tools/web/js-budget.mjs

## Phase log
- [x] plan · 2026-11-17 · M; owner request item 4 + "mọi trò chơi đều tích hợp pháo hoa" + budget choice "tách game khỏi shell"
- [x] build · 2026-11-17 · pick-first flow (default) + ask-first option, tap-to-judge (positive-only), verdict line, 90 s judge time with a question, confetti option (quiet/reduced win), pre-line text; js-budget excludes game chunks (source map → games/*/src) → shell 238.6/250
- [x] verify · 2026-11-17 · lesson-run dom 13/13, unit+dom 561, devices 124/124, lint/typecheck clean
- [ ] review · [ ] ship
