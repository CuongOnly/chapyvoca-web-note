## Interfaces (app-classroom/src/features/lesson-run)
- question-deck.ts: `createQuestionDeck(questions, log)` → { next(), collapse(), reveal(), current(), view(): "none" | "full" | "corner" | "answer", subscribe }
- question-card.tsx: QuestionCard (full / corner / answer), FLIP via engine-kit `animate` (transform + opacity only; reduced = instant)
- model.ts: LessonRun gains `deck`, `setQuestions(list)`, `nextQuestion()`, `collapseQuestion()`; record() uses deck.current()?.id else oral id; after judged → deck.reveal()
- keys.ts: view "full" + Next → collapse (swallowed)
- use-game.ts: on session start load `repos.questions.list()` → lesson.setQuestions
## Reuse
EventLog.append("question.shown"), engine-kit animate, existing judge bar + scoreboard overlay, appRepos.
