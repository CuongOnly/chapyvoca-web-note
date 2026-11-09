## Files
- database: 20-tables/{learner-xp,learner-sections}.sql, 30-security/learner-league-policies.sql, 40-functions/api/{learner-add-xp,learner-complete-section}.sql, 50-views/report/{league,learner-profile}.sql, 90-tests/api/learner-league.test.sql, apply-order.json
- schemas: zh/league.schema.ts, api/learner/{sync-learner-xp,complete-section,get-my-league}.contract.ts, api/public/get-league.contract.ts, indexes
- server: core/league/rank-league.ts, modules/learner/{sync-learner-xp,complete-section,get-my-league}/*, modules/public/get-league/*, module indexes, test/learner/league.int.test.ts
- api-client: endpoints learner (3) + public get-league
- storage: preference key xpSyncedAt
- app-classroom: app/{xp-sync.ts, learner.ts (XP_EVENT), account.ts, router.tsx, app.tsx}, routes/league/{league-page.tsx, league.css}, routes/learn/topic-picker.tsx (reportSection), routes/site/{site-nav.ts, site-icons.tsx}, i18n, vite.config.ts (zone-learn + league)
- 06-testing/20-e2e/league.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-09 · parts 3+4 merged (public site: cloud XP feeds a public league)
- [x] design · 2026-11-09 · idempotent XP events with Vietnam-day window + daily cap; ranking in service; league read via RLS select policy, report.learner_profile filters own row
- [x] test · 2026-11-09 · SQL 14 checks, server 5, e2e 3 (podium/anon/my rank, guest 360, game XP synced)
- [x] build · 2026-11-09
- [x] verify · 2026-11-09 · pnpm check 448, test:db 96, devices 97/98 (questions import flaky in the full run; passes alone), js-budget shell 241.3/250 · zone 19.2/120, screenshots 1280/390
- [x] review · 2026-11-09 · security BLOCK (open read policies, XP cap race, public endpoint load) + perf HIGH (full aggregate per GET, unsorted limit) → public-columns app.league_entries refreshed per learner, SQL order by + limit 20 + count, 30 s cache + "board" rate group, advisory lock + id/kind checks + 7-day window, range-read XP sync, abortable league requests → both PASS
- [ ] follow-up · one-time notice before an existing learner's name first appears; batch section reports; aria-busy while refetching; EXPLAIN with 50k entries (partial indexes per level if needed); shell budget headroom 7.4 KB
- [x] ship · 2026-11-09 · merged
