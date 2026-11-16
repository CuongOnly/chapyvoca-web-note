## Files
- 05-source/database/00-roles/roles.sql, 60-grants/grants.sql, 90-tests/api/billing.test.sql
- 00-bootstrap/30-tools/db/setup-env.mjs
- 05-source/shared/testing/src/db/pg-harness.ts
- 05-source/backend/server/src/core/config/secrets.ts, core/app/app-deps.ts, core/db/with-request.ts, core/billing/{webhook-key,sepay-verify}.ts, main.ts
- 05-source/backend/server/src/modules/billing/sepay-webhook/service.ts
- 05-source/backend/server/test/billing/sepay-webhook.int.test.ts, test/core/http-and-config.int.test.ts
- 01-design/10-architecture/decisions/ADR-0019-billing-sepay.md

## Phase log
- [x] plan · 2026-11-15 · owner asked to raise billing security; option B (billing role + SePay API cross-check + optional IP allowlist)
- [x] design · 2026-11-15 · classplay_billing role (only role with EXECUTE on begin_service_request/record_bank_transaction), SePay API details as source of truth, optional IP list, setup-env --billing
- [x] test · 2026-11-15 · SQL: billing role isolation; server: swapped code/amount ignored, unknown id → 503, zero-money → 403, app pool refused, IP list, parseVnd edges, secrets rules
- [x] build · 2026-11-15 · implemented; record from SePay reply, token required unless SEPAY_VERIFY=off (never in production)
- [x] verify · 2026-11-15 · check 529/529, test:db 189
- [x] review · 2026-11-15 · security BLOCK (HIGH: webhook code not verified) → record from SePay data → PASS; LOW items fixed
- [x] ship · 2026-11-15 · archived, merged
