## Why
Games and the Console need the same framework-free stage components so each game stays small and consistent (split out of ui-core).

## What Changes
- Plain-DOM `QuestionCard`, `AnswerOption`, `TimerRing`, `StudentChip`, `ExplanationPanel`, `RewardBurst`; rich text via KaTeX (trust:false, no innerHTML from data).
- React wrappers (`useStageComponent`), `VirtualList` (> 50 rows). Each component: reduced + low-tier variant, demo page, 3-size visual test.

## Out of scope
Tokens and themes (done in ui-core).

## Impact
- Phase F1 (after engine-core scope/motion). Package `ui`. Size: M.

## Note (2026-11-05)
Rich text (KaTeX) was split into change `rich-text-katex`; the remaining stage components stay here.
