## Why
Parts 3 + 4 of `add-zh-learner-league`, merged into one change because the cloud progress only exists to feed the leaderboard. ChapyVoca is public, so the competition is open to every learner.

## What Changes
- **Cloud XP:**
  - Signed-in learners send the XP they earn in the browser to `api.learner_add_xp`.
  - Batches hold at most 200 events. Each event has an id (timestamp + kind), so a resend never counts twice.
  - Days follow Vietnam time, from 30 days back to 1 day ahead. The cap is 3000 XP per day.
  - Events are debounced by 2 s after each XP award, and every send starts from the last mark already sent.
- **Sections:** when every sentence of a topic group at a level has been studied, the browser reports it once. `api.learner_complete_section` records it once and gives a one-time 20 XP bonus.
- **Public leaderboard `/thi-dua`:**
  - Periods: this week (Monday, Vietnam time) and all time. Filters: HSK level and "who you are".
  - Shows the top-3 podium and up to rank 20. Only learners with XP appear, so there is no bottom list.
  - Hidden names show as "Bạn học ẩn danh". No ids and no emails reach the browser.
  - Ties share a rank (1, 1, 3). A learner sees their own rank; a guest sees a sign-in prompt.
  - "Thi đua" replaces "Sơ đồ trang" in the main nav; the sitemap stays in the footer.

## Options
1. Server events + SQL view + ranking in the service (chosen): reuses the data layer; ranking is pure and tested.
2. Send only totals from the client: simpler, but a client could post any total. Rejected.
3. A materialised view or weekly snapshot table: faster at scale, but premature now. Kept as a follow-up.

## Out of scope
- Friends and groups, push notifications, seasons and rewards, moderation tools for display names (names are checked at input).
