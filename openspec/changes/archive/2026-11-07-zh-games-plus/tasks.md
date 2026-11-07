## Files
- tools/standards: 00-bootstrap/30-tools/web/js-budget.mjs, 01-design/50-performance/PERFORMANCE.md §3, ADR-0015 (consequence), app-classroom/vite.config.ts (codeSplitting groups), package.json sideEffects (api-client, content, contracts)
- app-classroom features/zh-arcade: listen-game.ts, srs-feed.ts, arcade-kit.ts (voice, onAnswer), arcade-logic.ts (buildListenChoices, MatchCard.wordId), {race,bubble,pinyin,match}-game.ts (onAnswer), index.ts, arcade-games.css, test/{arcade-logic,srs-feed}.test.ts
- app-classroom routes: arcade/arcade-page.tsx (SRS pick + record), home/{arena-art.tsx, game-arena.tsx, home.css}, i18n vi/en
- content/src/zh: fetch-pack.ts, lexicon.worker.ts, lexicon-client.ts, load-pack.ts
- 06-testing/20-e2e/zh-games.e2e.devices.test.ts (listen + SRS rows + 360 layout)

## Phase log
- [x] plan · 2026-11-07 · owner "hoàn thành nốt"; plan approved (budget split = standards edit in plan mode)
- [x] design · 2026-11-07 · zone budget 120 KB; onAnswer seam; Worker with main-thread fallback
- [x] test · 2026-11-07 · listen choices, pickWords order/limit/determinism, e2e listen + SRS rows
- [x] build · 2026-11-07
- [x] verify · 2026-11-07 · pnpm check 432 tests, js-budget shell 233.3/250 · zh 14.9/120, devices zh-games 7/7, screenshots 1280/390
- [x] review · 2026-11-07 · security PASS (Low fixed: worker message shape checks rows, Map build errors reset the cache); perf no BLOCK — Mediums fixed: Map built in 2,000-row slices yielding between them, worker error/timeout no longer re-downloads on the main thread, SRS writes chained per word (+unit test); Low fixed: size-limit entry for lexicon.worker (26.5/30 KB)
- [ ] follow-up · move lazy route entry modules (learn-page-*) into zone-* groups; assert no zone-* in index.html modulepreload; low-tier trace of lexicon load (perf:smoke not yet available)
- [x] ship · 2026-11-07 · merged
