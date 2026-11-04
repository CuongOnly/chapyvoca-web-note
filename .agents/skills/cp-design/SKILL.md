---
name: cp-design
description: >-
  Step 2 of the ClassPlay workflow — write design.md (interfaces, reuse check,
  files) and tasks.md with a Files list and runnable checks. Use after cp-plan.
---
# cp-design — thiết kế
Read: proposal.md, file headers of candidate modules (first 10 lines only), docs listed in the proposal.
`design.md` must contain:
- **Interfaces**: exported types/functions with signatures (no bodies) and the standard IDs each file must meet (`01-design/80-standards`; algorithms by ALG-ID).
- **Reuse check** table: need → existing module used (path) → or "new, because …". Rule of three: if similar code
  already exists twice, extract it into the owning package (engine-kit, ui, testing, schemas, domain) in this change.
- **Rejected approaches** (copy relevant `00-bootstrap/LESSONS.md` lines) and **Budgets** affected.
`tasks.md`: starts with **Files** (exact paths), then groups of ≤ 2-hour tasks, each group ending with a pnpm check.
Add spec deltas (`#### Scenario` = future test). Finish with `pnpm spec:validate`. Update file headers (@purpose/@exports/@standards) of files you will create. Security-relevant changes add a row to the change's spec for data-exposure or accounts.
