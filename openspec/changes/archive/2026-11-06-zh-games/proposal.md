## Why
SyncLearn's 4 vocabulary games (pairs, speed quiz, pinyin order, falling words) must live in ChapyVoca's "Khu trò chơi" (ADR-0015). They need ChapyVoca's motion quality and the positive-only rule.

## What Changes
- **Pure rules** in `features/zh-arcade/arcade-logic.ts`, all randomness through an injected Rng (decide first, animate after):
  - 4-option questions with distinct meanings;
  - character ↔ meaning pairs;
  - pinyin rounds built from real syllables (the word's own spaced pinyin, or single-character entries of the deck), never shown pre-solved.
- **Games:** imperative modules on a shared `Kit` (listeners through an AbortController, tracked timers and WAAPI animations, `destroy()` releases everything):
  - Ghép thẻ từ vựng: flip pairs; a mismatch just flips back.
  - Đua xe tri thức: 10 questions; the CSS car advances on a right answer; a 10 s timer per question with no penalty.
  - Xếp chữ Pinyin: 8 rounds; tap a slot to undo; a wrong order shows the right one.
  - Bắn bong bóng Pinyin: replaces "falling words"; 60 s, no lives; bubbles rise with WAAPI and stay static under reduced motion.
- **`/tro-choi` page:** game picker, deck and HSK level, a stage that is mounted and destroyed, a result screen with Chapy. XP is +5 per right answer, logged as an activity.

## Impact
- Rules: 1, 2, 4, 6, 8. PERFORMANCE §4 (transform/opacity only), MOB.
- ADR-0015.
