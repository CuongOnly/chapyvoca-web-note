## Files
- 05-source/database: 70-migrations/V0004__support-rating.sql, 40-functions/api/support-rate-message.sql, 50-views/report/{support-messages,support-threads,support-rating-stats}.sql, 90-tests/api/support-rating.test.sql, apply-order.json
- 05-source/shared/schemas/src: zh/support.schema.ts, api/learner/rate-support-message.contract.ts, api/admin/{get-support-ratings,get-support-inbox}.contract.ts, index files
- 05-source/frontend/api-client/src/endpoints: learner/rate-support-message.api.ts, admin/get-support-ratings.api.ts, index files
- 05-source/backend/server/src: core/assistant/support-rows.ts, modules/learner/rate-support-message/, modules/admin/get-support-ratings/, module indexes; test/learner/support-rating.int.test.ts
- 05-source/frontend/app-classroom/src: routes/support/{support-rating.tsx,support-chat.tsx,support.css}, i18n/{vi,en}.json
- 05-source/frontend/app-admin/src: support/{rating-summary.tsx,inbox-page.tsx}, admin.css, i18n/{vi,en}.json
- 06-testing/20-e2e/support.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-14 · per-message 👍/👎 (chosen) / 5-star per thread / feedback form
- [x] design · 2026-11-14 · V0004 columns; 1 api fn; needs_review derived in the view; 2 actions
- [x] test · 2026-11-14 · support-rating.test.sql, support-rating.int.test.ts, e2e rating step
- [x] build · 2026-11-14 · done; screenshots 1280/390, no overflow
- [x] verify · 2026-11-14 · pnpm check 488 pass (shell 249.7/250, zh 26.7/120), test:db 136 checks, server learner 26/26, e2e support 3/3; screenshots learner/admin 1280+390 no overflow
- [x] review · 2026-11-14 · security-reviewer PASS; fixed: unread flag only on a new 👎 (no inbox flooding), needsReview only sent to admins, security_barrier + gate comment on stats view
- [x] ship · 2026-11-14 · archived, merged
