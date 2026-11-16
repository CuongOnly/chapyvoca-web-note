## Files (1/4 billing-core)
- 01-design/10-architecture/decisions/ADR-0019-billing-sepay.md
- 05-source/database/20-tables/{billing-plans,billing-orders,bank-transactions,access-periods}.sql, 30-security/billing-policies.sql
- 05-source/database/40-functions/app/{is-billing-service,billing-period,new-order-code,add-access-period,apply-order-payment}.sql
- 05-source/database/40-functions/api/{begin-service-request,create-billing-order,record-bank-transaction,grant-access,revoke-access}.sql
- 05-source/database/50-views/report/{billing-plans,my-access,my-billing-orders,billing-ledger}.sql, 60-grants/grants.sql, apply-order.json, 90-tests/api/billing.test.sql
- 05-source/shared/schemas/src/api/billing/{index,sepay-webhook.contract}.ts, api/index.ts
- 05-source/backend/server/src/core/{billing/webhook-key,config/secrets,db/with-request,app/app-deps,app/build-app,app/register-modules,security/csrf-origin-check}.ts, main.ts, modules/billing/**
- 05-source/backend/server/test/billing/sepay-webhook.int.test.ts, test/core/http-and-config.int.test.ts

## Phase log
- [x] plan · 2026-11-15 · L → 3 M (billing-core, checkout+SePay webhook, content gate); option B (server-gated packs); integer VND, calendar months in VN time, stacking renewals, idempotent webhook; waiting for owner approval
- [x] design · 2026-11-15 · owner approved (SePay token created; asked for admin ledger); ADR-0019; split into 4 M: billing-core → billing-admin → billing-checkout → content-gate; VN calendar months, last valid day inclusive, stacking, idempotent webhook + on-demand reconcile
- [x] test · 2026-11-15 · billing.test.sql (42 checks: month ends, leap year, VN midnight, stacking without drift, day grants, order reuse, webhook matched/duplicate/already_paid/underpaid/overpaid/content code/unmatched/outgoing/fractional, isolation, ledger admin-only, grant/revoke audit); webhook int (401/503/200, replay once, bypass attempts); secrets
- [x] build · 2026-11-15 · billing-core: tables + api + views; SePay webhook (Apikey gate on matched route, Origin exemption by route); found + fixed own bypass (req.url with ?query skipped the key gate)
- [x] verify · 2026-11-15 · check 521/521, test:db 186, docs/spec green; shell 249.4/250
- [x] review · 2026-11-15 · security BLOCK → fixed (Critical req.url bypass, Medium csrf exemption, service flag cleared in begin_*; billing role split recorded as follow-up) → PASS
