## Files
- content/src/zh/{topic-groups.ts, index.ts}
- app-classroom/src/routes/learn/{hsk3.ts, hsk-note.tsx, topic-picker.tsx, learn-bits.tsx, text-views.tsx, speaking-view.tsx, learn.css}, i18n vi/en
- 06-testing/60-repo-gates/zh-topic-groups.test.ts, 06-testing/20-e2e/zh-learning.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-09 · part 1 of add-zh-learner-league; client-side mapping chosen
- [x] design · 2026-11-09 · 8 groups, ordered keyword rules, HskNote inside LevelChips
- [x] test · 2026-11-09 · repo test: all 273 real topics matched, ≥ 4 groups per level, tricky cases; e2e group filter (250/1000) + HSK note + 360 px
- [x] build · 2026-11-09
- [x] verify · 2026-11-09 · pnpm check 435, devices 88 + 2 new, js-budget shell 236.3/250 · zone 15.9/120, screenshots 1280/390
- [x] review · 2026-11-09 · perf: no High; Medium fixed (group per topic cached), Lows fixed (one pass + learned split from totals, transform-only hover, shared NumberFormat)
- [x] ship · 2026-11-09 · merged
