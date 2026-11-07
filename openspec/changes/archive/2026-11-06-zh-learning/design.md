## Interfaces
- **Domain:**
  - `recordReview(progress | null, remembered, now) → SrsProgress`
  - `reviewQueue(ids, { progressOf, now, rng }, limit) → Id[]`
  - `streakDays(days, today)`
- **Storage:** `LearnerRepo`, with the methods `progressOf`, `saveProgress`, `logActivity`, `recentActivity`, `totals`, `schedule`, `saveSchedule` and `deleteSchedule`.
- **App:**
  - `learner()` is the shared repo.
  - `useLearnerTotals()` returns totals and the streak, and refreshes on `notifyLearner()`.
  - `awardXp(kind, detail, xp)` adds XP.

## Reuse
- zh packs loader
- `SiteLayout`, `SiteLink`
- `useLoad`
- `speakZh`
- `createSeededRng` + `expandSeed`
- the repo contract-suite pattern

## Files
See tasks.md.
