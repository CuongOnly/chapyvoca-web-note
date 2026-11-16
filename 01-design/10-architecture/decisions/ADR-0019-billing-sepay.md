# ADR-0019: Paid plans with VietQR transfers confirmed by SePay webhooks

Status: Accepted (owner, 2026-11-15: prices given; VietQR + automatic confirmation; SePay account and API token created; admin ledger of money in/out, buyer, plan, usage period)
Changes: openspec/changes/add-paywall (split into add-billing-core, add-billing-admin, add-billing-checkout, add-content-gate)
Extends: ADR-0006 (data layer), ADR-0015 (Chinese zone), ADR-0017 (learner accounts)

## Context
The first five lessons/topics of each corner stay free. Everything else needs a signed-in learner with an active paid plan. Payment is a bank transfer through a VietQR code. SePay watches the receiving bank account and calls our webhook for each transaction. Because this is money, amounts, dates and duplicates must be exact and auditable.

## Decision
1. **Money.**
   - Amounts are integer VND (`bigint`), never floating point.
   - Plans (`app.plan`: code, months, price, list price) live in the database.
   - Each order copies the price it was created with, so later price changes never alter it.
2. **Order code.**
   - Format: prefix `CV` + 8 characters from Crockford base32 (no I/L/O/U), generated in PostgreSQL from the random bytes of `gen_random_uuid()` (core, no extension; collision → retry under a UNIQUE constraint). It contains no personal data.
   - It is the transfer content, and SePay "payment code detection" (prefix `CV`) extracts it.
   - Orders wait 24 h; a later matching payment is still credited.
3. **Webhook.**
   - Endpoint: `POST /api/billing/sepay-webhook`, no cookie, exempt from the Origin check.
   - Authentication: header `Authorization: Apikey <SEPAY_WEBHOOK_KEY>`, compared in constant time.
   - SePay's `id` is UNIQUE, so a retried webhook is recorded once and still answers `200 {"success": true}`.
   - Everything happens in ONE transaction in `api.record_bank_transaction`: store the transaction, match the code, mark the order paid, add the access period.
4. **Matching.**
   - The plan unlocks only when `transferType = "in"`, the code matches an order and `amount ≥ order amount`.
   - Underpaid or unknown-code transfers are kept as "needs review" and unlock nothing.
   - Overpaid transfers unlock and record the difference for the admin.
   - Outgoing transfers are stored for the ledger only.
5. **Time.**
   - Only the database clock (`now()`) is used. The bank's `transactionDate` is kept for display only.
   - Every plan date is computed in `Asia/Ho_Chi_Minh` local time; expiry is local midnight starting the day after.
     - A period starts at `greatest(now, end of the learner's latest active period)`, so a renewal never loses a day.
     - Its last valid day is `start date + N calendar months`. PostgreSQL clamps the month end: 31 Jan + 1 month = 28/29 Feb.
   - Access check: `starts_at ≤ now() < ends_at` and not revoked. It runs on the server for every locked lesson request.
6. **Reconciliation.**
   - `SEPAY_API_TOKEN` (server env only) calls `GET https://my.sepay.vn/userapi/transactions/list?since_id=` on admin demand.
   - Results go into the same `api.record_bank_transaction`, so it is idempotent. A missed webhook can never lose a payment.
7. **Admin.**
   - The ledger view `report.billing_ledger` lists money in and out, buyer (name + masked email), order code, plan, amount, paid time and access from–to.
   - Admins can grant or revoke a period with a reason. Every write is audited in `app.admin_audit`.
8. **QR.**
   - The image comes from `https://qr.sepay.vn/img` (account, bank, amount, code). The CSP `img-src` allows that host.
   - Bank details and the code are also shown as text with copy buttons, so the learner can still pay if the image fails.

## Rules made explicit after the security review (2026-11-15)
- **Late payments.** A matching payment after `pay_by` is still credited. The money was received, and the order code is unique.
- **Period length.**
  - A fresh purchase's last valid day is the purchase day (VN) + N calendar months, so the purchase day itself is a bonus day.
  - A stacked purchase's last day is the previous chain anchor + N months: exactly N months after the previous last day.
  - Day grants add N days after the current last day.
- **Webhook gate.**
  - The key check and the Origin exemption match the routed path (`routeOptions.url`), never the raw URL. Tests cover `?`, `?&`, a trailing `/`, upper case and `%2D`.
  - Every `api.begin_*` clears `app.service`.
- **Defence in depth (harden-billing, 2026-11-15).**
  - **Role.** A dedicated `classplay_billing` login role (`BILLING_DATABASE_URL`) is the ONLY role with EXECUTE on `api.begin_service_request` and `api.record_bank_transaction`. They are revoked from `classplay_app`, so a bug anywhere else in the app cannot record a payment.
  - **SePay check.**
    - With `SEPAY_API_TOKEN` (required in production), each webhook transaction is first confirmed through `GET https://my.sepay.vn/userapi/transactions/details/{id}`. The id, direction, exact integer amount and content must match.
    - A mismatch returns 403 and nothing is recorded, so a leaked webhook key cannot forge money.
    - If the SePay API is unreachable, the webhook returns 503 so that SePay resends it.
  - **Optional IP list.** `SEPAY_ALLOWED_IPS` holds SePay's published source IPs. It requires a correct `TRUST_PROXY`.

## Secrets (never in repo, logs, URLs, DB or browser)
- `SEPAY_WEBHOOK_KEY`: random value of at least 32 characters, also entered in the SePay webhook "API Key" field.
- `SEPAY_API_TOKEN`: the SePay API access token (confirms every webhook; required in production).
- `BILLING_DATABASE_URL`: connection of role `classplay_billing` (`pnpm db:setup-env --billing` appends it to `.env`).
- Bank account details (`BILLING_BANK_ACCOUNT`, `BILLING_BANK_CODE`, `BILLING_ACCOUNT_NAME`) are public by nature but configured in env as well.

## Consequences
- New tables: plan, billing order, bank transaction, access period. New `api.*` functions with SQL tests for month ends, leap years, stacking, duplicates and underpayment.
- Locked packs move behind an authenticated endpoint (add-content-gate). Free packs stay static.
- No card or e-wallet gateway, no automatic refunds and no VAT invoices yet.
