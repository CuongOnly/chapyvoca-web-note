# Tasks

## Files

- `05-source/database/70-migrations/V0006__m1-discount.sql` (set m1 to 62,300 VND, retain 89,000 VND list price, clear first-time override)
- `05-source/database/90-tests/api/billing.test.sql` (verify new order amount for first-time and returning learners)
- `05-source/frontend/app-classroom/src/routes/checkout/i18n/vi.json`
- `05-source/frontend/app-classroom/src/routes/checkout/i18n/en.json`
- `06-testing/20-e2e/checkout.e2e.devices.test.ts` (verify displayed price/discount and pending status in both locales)

## Tasks

### Authoritative m1 price

- [ ] Add a one-time migration setting m1 to 62,300 VND against 89,000 VND, with no first-purchase override.
- [ ] Update SQL billing coverage so new m1 orders cost 62,300 VND for first-time and returning learners; paid transfers match the new amount.
- [ ] Run `pnpm check` and validate SQL migration formatting/static rules.

### Checkout pending status and display

- [ ] Change `checkout.waiting` to “Đang xử lý” / “Processing”.
- [ ] Update checkout device coverage for the 30% m1 price and pending status in vi/en.
- [ ] Run targeted checkout device E2E and `pnpm check`.

### Workflow gates

- [ ] Run `pnpm spec:validate` and record verification evidence before review.

## Phase log

- [x] plan · 2026-11-17 · chose authoritative m1 price of 62,300 VND (30% off 89,000) for all learners; no first-purchase override
- [x] design · 2026-11-17 · reuse existing plan response/order capture and checkout status key; no contract changes; spec delta added; `pnpm spec:validate` passed 60/60
- [ ] test
