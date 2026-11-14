## Files
- 05-source/database: 20-tables/session-log.sql, 30-security/session-log-policies.sql, 40-functions/api/session-log-{start,end,seen}.sql, 50-views/report/admin-{sessions,users,activity-stats}.sql, 90-tests/api/session-log.test.sql, apply-order.json
- 05-source/shared/schemas/src/api: learner/session-heartbeat.contract.ts, admin/get-admin-{activity-stats,users,sessions}.contract.ts, index files
- 05-source/frontend/api-client/src/endpoints: matching *.api.ts + index files
- 05-source/backend/server/src: core/auth/{session-log,better-auth,session-resolver,auth-plugin}.ts, main.ts, modules/admin/get-admin-*/, modules/learner/session-heartbeat/, module indexes
- 05-source/backend/server/test/admin/activity.int.test.ts
- 05-source/frontend/app-classroom/src/app/{account,presence}.ts
- 05-source/frontend/app-admin/src/{app.tsx,admin.css,i18n/*.json,activity/*}, test/activity.dom.test.ts

## Tasks
- [x] Table, RLS policies, api functions, report views + SQL tests
- [x] Better Auth hooks → session log (skip pre-TOTP session; swallow errors)
- [x] 4 contracts / endpoints / modules
- [x] Learner presence heartbeat (lazy, visible tab only)
- [x] Admin tab "Người dùng & phiên"
- [x] Server integration test (real Google flow) + DOM test + screenshots 1280/390

## Phase log
- [x] plan · 2026-11-14 · options: hooks+SQL-verified (chosen) / read auth.session / HTTP-layer log
- [x] design · 2026-11-14 · one table, 3 api, 3 report views, 4 actions; email masked in SQL
- [x] test · 2026-11-14 · session-log.test.sql, activity.int.test.ts, activity.dom.test.ts
- [x] build · 2026-11-14 · done
- [x] verify · 2026-11-14 · pnpm check 485 pass (shell 249.4/250, zh 26.4/120), test:db 125 checks, server activity int 2/2, dom 4/4, devices 107 (4 goto timeouts under load, re-run 33/33 pass); screenshots 1280/390 no overflow
- [x] review · 2026-11-14 · security-reviewer PASS; fixed Medium (RLS writes/reads only for classplay_owner members + no-grant assertion), end reason signout/expired, fail-closed pre-TOTP check; global rate limit 300/min covers presence. Follow-ups: session_log retention purge (maint), redacted warn on log write failure
- [x] ship · 2026-11-14 · archived, merged
