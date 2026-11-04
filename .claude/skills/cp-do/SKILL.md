---
name: cp-do
description: >-
  Run any ClassPlay request end to end through the 8-step workflow (classify,
  plan, design, test, build, verify, review, ship). Use for every new feature,
  fix or change request, even when the user gives no command.
---
# cp-do — orchestrator (00-bootstrap/20-workflow/WORKFLOW.md)

1. Classify the request (write the size at the top of your first reply):
   - **S** tiny fix, ≤ 2 files, no contract/security/data-layer impact → steps 4, 5, 7 (tasks.md still required).
   - **M** feature inside one package/app → all steps; continue automatically after step 2 if `pnpm spec:validate` is green.
   - **L** crosses packages, touches contracts, accounts, data layer or > 12 tasks → split into several M changes;
     stop after step 1 and ask the user to approve the plan.
2. Run the steps in order, ONE step per turn, each through its own skill:
   `cp-plan` → `cp-design` → `cp-test` → `cp-build` → `cp-verify` → `cp-review` → `cp-ship`.
3. Every step writes its result into `openspec/changes/<id>/` (never only into chat). Append one line to the
   change's `tasks.md` "Phase log": `- [x] <step> · <date> · <one-line result>`.
4. Resume rule: to continue later (any tool, new session), read only `tasks.md` Phase log and do the next step.
5. Stop rules: same failure twice → `systematic-debugging` + read `00-bootstrap/LESSONS.md`; three failed attempts → stop,
   add a LESSONS line, ask the user.
