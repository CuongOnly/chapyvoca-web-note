---
name: cp-ship
description: >-
  Step 7 of the ClassPlay workflow — archive the change, update STATE and
  LESSONS, commit. Use after cp-review passes.
---
# cp-ship — hoàn tất & ghi nhận
1. `openspec-archive-change <id>` (moves deltas into openspec/specs).
2. `00-bootstrap/STATE.md`: ≤ 3 lines (what changed, new public symbols, open risks).
3. `00-bootstrap/LESSONS.md`: one line per approach that failed during this change (or none).
4. Conventional Commit (`feat(domain): …`), one change per commit/PR. Reply to the user in ≤ 5 lines: result, files, next step.
