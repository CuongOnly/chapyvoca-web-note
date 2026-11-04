---
name: cp-test
description: >-
  Step 3 of the ClassPlay workflow — write failing tests from the change's spec
  scenarios before any implementation. Use after cp-design.
---
# cp-test — test trước
Delegate to the `test-writer` subagent when available (cheaper model). Inputs: spec delta + design.md Interfaces only.
- One test per `#### Scenario` (name the test after the scenario). Property tests for domain invariants (fast-check).
- Reuse `05-source/shared/testing` (builders, fakes, `createTestGameContext`, `describeGameConformance`, `withTestDb`); never write new fakes there is already one for.
- Synthetic data only. Run the tests once and confirm they FAIL for the expected reason (missing export / wrong value), not a typo.
