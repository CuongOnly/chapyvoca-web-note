# Proposal

## Why

Audit of the learning logic (owner 2026-11-18: "kiểm tra tối ưu lại logic học tập"): every correct answer climbed one SRS step, even before the item was due. Seeing the same word four times in one arcade round therefore marked it "đã thuộc" (30-day step) within minutes, which defeats spaced repetition and inflates progress.

## What Changes

- `recordReview`: a correct answer before `dueAt` on a learning/memorized item counts as correct (learned, XP, `correct` +1, `lastAt`) but keeps the interval and due date. On-time correct answers climb as before; a miss still resets to "needs review"; a needs-review item answered correctly returns to the first step at once.
- Tests updated: the ladder test now reviews on each due date; a new test covers early answers.
