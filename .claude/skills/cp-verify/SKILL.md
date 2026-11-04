---
name: cp-verify
description: >-
  Step 5 of the ClassPlay workflow — run every gate that applies and report
  evidence, not claims. Use after cp-build and before cp-review.
---
# cp-verify — kiểm tra
Run and report pass/fail with the last 20 lines of any failure:
- always: `pnpm check` · `pnpm spec:validate` · `pnpm agents:check`
- touched games: `pnpm test:conformance` (+ `pnpm perf:smoke --game <id>` when it exists)
- touched SQL: `pnpm test:db` + sqlfluff · touched frontend build: `pnpm security:scan-bundle` · touched media: `pnpm media:check` · touched UI: screenshot at 1280×720 and 1920×1080 and look
Use `verification-before-completion`. Anything red → back to cp-build (counts toward the stop rule in cp-do).
