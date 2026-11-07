## Files
- 05-source/shared/domain/src/srs/{srs-ladder,review-queue,streak}.ts, src/index.ts, test/srs.test.ts
- 05-source/shared/schemas/src/zh/learner.schema.ts, src/index.ts
- 05-source/frontend/storage/src/ports/learner-repo.ts, src/learner/{learner-common,learner.memory,learner.dexie}.ts, src/index.ts, test/learner.contract.test.ts
- 05-source/frontend/app-classroom/src/app/{learner.ts,router.tsx,app.tsx}, routes/learn/*, routes/review/*, routes/schedule/schedule-page.tsx, routes/site/site-layout.tsx, routes/home/home-page.tsx, i18n/{vi,en}.json
- 06-testing/20-e2e/zh-learning.e2e.devices.test.ts

## 1. Domain + storage
- [x] 1.1 SRS ladder, queue, streak (+ fast-check properties)
- [x] 1.2 learner schemas + repo (memory + Dexie, one contract suite)
## 2. App
- [x] 2.1 Góc học tập (overview, decks, grammar, sentences, reading)
- [x] 2.2 Ôn tập (flip cards, SRS, XP) + Lịch học
## 3. Checks
- [x] 3.1 e2e (search toneless → card → star; 10-card review = +100 XP; plan tick = +5 XP; layout 360/1280), screenshots

## Phase log
- [x] plan · 2026-11-06 · owner approved the program plan (domain change in plan mode)
- [x] design · 2026-11-06 · separate Dexie DB for learner data; pagination instead of the skeleton VirtualList
- [x] test · 2026-11-06
- [x] build · 2026-11-06
- [x] verify · 2026-11-06 · pnpm check 401, test:devices 79; checkboxes → 48 px toggles; corner nav wraps
- [x] review · 2026-11-06 · security PASS (+Mediums fixed: activity cap 5,000, validated reads, real dates, schedule XP once, fixed log label, storage errors → Result); perf BLOCK (search 43–60 ms/keystroke, full-table read per answer) → fixed: precomputed search keys + deferred query (< 20 ms gate on the real 7-9 pack), progressGet by key, busy guard, shared totals cache, detail prefetch, perspective on stage
- [x] review(2) · 2026-11-06 · perf re-review High (activity cap lowered XP) → persisted rollup snapshot (Dexie v2 meta) → PASS; security PASS
- [x] ship · 2026-11-06 · merged
