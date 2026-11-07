## Why
Owner (2026-11-07): "hoàn thành nốt" — finish the Chinese zone follow-ups.
- Games should make vocabulary stick, with more listening practice.
- The JS budget gate counted the self-study zone against the classroom shell (249.6/250).
- Parsing the lexicon (several MB) blocked the main thread (zh-learning-plus follow-up).

## What Changes
- **JS budget split:**
  - The classroom shell stays at ≤ 250 KB gzip.
  - The Chinese study/game zone (lazy routes, chunks `zone-*`) gets its own limit of ≤ 120 KB gzip (PERFORMANCE §3, ADR-0015).
  - The `lexicon.worker` chunk is excluded from both totals.
- **Arcade game 5, "Nghe chọn chữ":**
  - The app speaks a word (it plays automatically each round; 🔊 replays it) and the learner picks the character out of 4.
  - Right → +5 XP and the pinyin + meaning are shown. Wrong → the right character + pinyin are shown, with no minus.
  - No voice or quiet mode → the pinyin is shown instead of sound.
  - The home arena shows a 5th card.
- **Games feed SRS memory:**
  - The arcade picks 40 words through `reviewQueue` (needs review → new → due → later), so weak words are played first. Xếp pinyin uses the whole level, because syllables are built from single characters.
  - Every answer is recorded with `recordReview` in the learner's IndexedDB.
- **Lexicon in a Worker:**
  - `lexicon.json` is fetched, size-checked and parsed with `parseWith` + Zod in a module Worker; the main thread builds only the Map.
  - Without a Worker, or if it errors or times out, loading falls back to the main thread.
  - `fetchPack` is extracted into `zh/fetch-pack.ts` and shared by both paths.

## Options
1. Raise the 250 KB shell limit → rejected (it weakens the classroom budget).
2. Separate zone budget + chunk groups → chosen.
3. Lazy-load more shell parts → not enough headroom on its own.
