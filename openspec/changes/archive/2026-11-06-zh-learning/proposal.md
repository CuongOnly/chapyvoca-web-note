## Why
SyncLearn's learning features must live in ChapyVoca (ADR-0015): browsing every deck, grammar, sentences and readings, spaced-repetition review, stars, a study plan and activity XP. ChapyVoca is local-first, so these run without an account.

## What Changes
- **Domain** (`srs/`):
  - SRS ladder 1/4/14/30/90 days; "memorized" from 30 days; a miss resets to 0 and marks the item needs_review.
  - XP is positive-only: +10 remembered, +2 practised.
  - Review queue in 4 tiers with a Fisher–Yates shuffle on the injected Rng.
  - Streak days.
- **Schemas:** learner rows (progress, activity, schedule), strict and with limits. No S1 data.
- **Storage:** `LearnerRepo` with memory and Dexie implementations. The Dexie one uses its own database, `classplay-learner`. One shared contract test covers both.
- **App:**
  - `/hoc` overview and the corners `/hoc/<slug>`:
    - decks with HSK level, toneless search, stars, 50-row pages and a word dialog (separable verbs show Ghép and Tách side by side);
    - grammar;
    - sentences, filterable by topic;
    - reading, with pinyin and translation toggles.
  - `/on-tap`: a flip-card review that writes progress, with a summary from Chapy.
  - `/lich-hoc`: stats, plans (+5 XP when done) and recent activity.
  - The header chip and the map XP use live totals.

## Impact
- Standards: ALG (unbiased shuffle, injected Rng/Clock), SEC-12/24, rule 6, ALG-16 (≤ 50 rows rendered), MOB.
- ADR-0015 (plan approved by the owner).
