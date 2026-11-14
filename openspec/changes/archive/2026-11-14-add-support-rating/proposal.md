## Why
The owner asked on 2026-11-14 to improve rating in the Q&A support. Today we cannot tell which answers from Chapy or from a helper actually helped.

## What Changes
- **Learner rating:**
  - Learners rate any answer from Chapy or a helper as 👍 "Hữu ích" or 👎 "Chưa đúng". Tapping the same button again clears the rating.
  - The UI updates optimistically and rolls back on a network error.
  - A 👎 shows "Người hỗ trợ sẽ xem lại" and marks the thread unread for the admin.
- **Data:**
  - Migration V0004 adds `rating` (-1, 1 or null) and `rated_at` on `app.support_messages`. Only answers can carry a rating.
  - `api.support_rate_message` runs only in the learner's own thread and rejects ratings on the learner's own questions.
- **Admin inbox:**
  - A summary strip shows % helpful over 7 days and over all time, the number of Chapy answers in the last 7 days, and the number of threads to review (clicking it opens the filter).
  - A new filter "Cần xem lại" lists threads with a 👎 that no helper has replied to since.
  - Each message carries a rating badge.
  - Fixed: the selected inbox filter is now highlighted.
- **API:**
  - `POST /api/learner/support/messages/:id/rate` with `{ rating: 1 | 0 | -1 }`.
  - `GET /api/admin/support/ratings`.
  - The inbox gains `status=needs_review`.
  - Messages carry an optional `rating` and threads carry an optional `needsReview`.

## Options considered
1. Per-message 👍/👎 with SQL-derived "needs review" (chosen). This is one tap, needs no new table, and the review flag clears itself when a helper replies.
2. A 1–5 star rating per thread. It is slower for learners and cannot point to the exact wrong answer.
3. A free-text feedback form. It adds an extra required step, which goes against UX-01.

## Impact
- DB: V0004, `api.support_rate_message`, `report.support_messages` (+rating), `report.support_threads` (+needs_review), `report.support_rating_stats`, SQL tests.
- Server: 2 new actions; `core/assistant/support-rows.ts`.
- Clients: learner `support-rating.tsx` and the chat bubble; admin `rating-summary.tsx` and the inbox.
