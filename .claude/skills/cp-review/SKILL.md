---
name: cp-review
description: >-
  Step 6 of the ClassPlay workflow — independent review of the diff with the
  security and performance reviewer subagents. Use after cp-verify is green.
---
# cp-review — duyệt
Scope: `git diff main...HEAD` only (never re-read unchanged files).
- `security-reviewer` when the diff touches accounts, server, SQL, imports, storage, dependencies.
- `perf-reviewer` when it touches games, ui, engine-kit, media.
- Walk `01-design/80-standards/60-REVIEW-CHECKLIST.md`; report rows as `severity | file:line | rule ID | fix`.
- Also check: files changed ⊆ tasks.md Files; reuse check honoured (no duplicate helpers).
Fix BLOCK findings via cp-build → cp-verify; record accepted LOW findings in tasks.md. Use `receiving-code-review` before acting on findings.
