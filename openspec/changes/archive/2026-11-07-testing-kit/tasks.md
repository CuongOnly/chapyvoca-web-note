## Files
- 05-source/shared/testing/**, 05-source/frontend/games/_conformance/**, 06-testing/**

## 1. To be planned by cp-design
- [ ] 1.1 Expand this list from the file headers under the Files globs (≤ 12 tasks; split otherwise)

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [ ] design
- [ ] test
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship

## Outcome (2026-11-07)
- [x] shared/testing implemented: builders, fakes, createTestGameContext, watchListeners, describeGameConformance (manifest, mount/start/pause/resume, idempotent destroy, abort releases, 20× mount/destroy leaves no window/document listeners, no negative awards)
- [x] 06-testing/10-conformance/run-all.dom.test.ts runs it for magic-wheel, radar-spotlight, alchemist-match (36 conformance tests); per-game skeleton conformance files removed
- [x] hostile import cases already covered by content/test/import.test.ts → skeleton removed
- [x] cleanup of superseded skeletons: features scoreboard/volunteer-tiles (→ lesson-run), sign-in (→ cloud-sync), roster-import (→ class-roster), class-reports/audio-controls (→ lesson-recap, shell quiet), ui/stage + ui/react (→ lesson-run React views; pagination instead of VirtualList), domain answers/search/timing/snapshot (no consumer yet), engine-kit assets loader (inline SVG), jobs/create-school (→ admin console), e2e/perf/device skeletons (→ 20-e2e + 50-devices suites)
- [x] attendance implemented (absent students never drawn) — change attendance folded here
- [x] ship · 2026-11-07
