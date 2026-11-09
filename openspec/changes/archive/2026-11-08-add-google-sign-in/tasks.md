## Files
- database: 70-migrations/V0003__learner-role.sql, 20-tables/learner-profiles.sql, 30-security/learner-profiles-policies.sql, 40-functions/app/assert-learner.sql, 40-functions/api/{begin-learner-request,learner-save-profile}.sql, 50-views/report/learner-profile.sql, 90-tests/api/learner-profile.test.sql, apply-order.json
- schemas: zh/learner-profile.schema.ts, api/learner/{get,save}-learner-profile.contract.ts + index, api/contract.ts (auth "learner"), index.ts
- server: core/auth/{better-auth,auth-routes,session-resolver,auth-plugin,require-learner,social-guard}.ts, core/config/secrets.ts, core/http/route-from-contract.ts, core/db/with-request.ts, core/app/register-modules.ts, main.ts, modules/learner/**, test/learner/learner.int.test.ts
- api-client: endpoints/learner/**, endpoints/auth/sign-in-google.api.ts, index
- storage: preferences key hskLevel
- app-classroom: app/{account.ts, router.tsx, app.tsx}, routes/account/{account-page,profile-form}.tsx + account.css, routes/learn/use-level.ts (+ deck/text/speaking views), routes/arcade/arcade-page.tsx, routes/home/{study-board.tsx, board-data.ts}, routes/site/{site-header.tsx, site-nav.ts}, i18n, vite.config.ts (zone-learn includes account)
- docs: ADR-0017, PERFORMANCE §3 zone row wording
- 06-testing/20-e2e/account.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-09 · owner: Google only for learners, admins keep password + TOTP
- [x] design · 2026-11-09 · ADR-0017; found that the TOTP plugin gates only email sign-in → session hook refuses Google sessions for privileged roles
- [x] test · 2026-11-09 · SQL 8 checks, server 6 (Google URL, guard, key pair, profile CRUD/authz), e2e 5 (guest, onboarding → header name + HSK 3, link refused, 360/1280)
- [x] build · 2026-11-09
- [x] verify · 2026-11-09 · pnpm check 443, test:db 79, devices 95, js-budget shell 239.7/250 · zone 18.1/120, screenshots 1280/390
- [x] review · 2026-11-09 · security BLOCK (trusted linking skipped email_verified → takeover; OAuth code in request log) → fixed: linking off + account.create.before (provider accounts only for learners), encrypted OAuth tokens, log drops /api/auth query (case-insensitive), learners cannot call get-session, real-cookie integration test → PASS
- [ ] follow-up · account deletion on /ca-nhan; optional password for Google learners; production redirect URI + rotate the Google secret
- [x] ship · 2026-11-09 · merged
