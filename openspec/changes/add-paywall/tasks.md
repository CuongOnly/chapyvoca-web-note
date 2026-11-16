## Files
- (filled in cp-design per sub-change after owner approval)

## Phase log
- [x] plan · 2026-11-15 · L → 3 M (billing-core, checkout+SePay webhook, content gate); option B (server-gated packs); integer VND, calendar months in VN time, stacking renewals, idempotent webhook; waiting for owner approval
- [x] design · 2026-11-15 · owner approved (SePay token created; asked for admin ledger); ADR-0019; split into 4 M: billing-core → billing-admin → billing-checkout → content-gate; VN calendar months, last valid day inclusive, stacking, idempotent webhook + on-demand reconcile
