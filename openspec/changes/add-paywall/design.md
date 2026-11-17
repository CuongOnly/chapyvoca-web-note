# add-paywall — design (ADR-0019)

Owner approval 2026-11-15: "cần làm gì tiếp theo… trong admin tạo trang hiện thị các thông tin người giao dịch… thanh toán chuẩn xác 100%, thời gian mở khoá đúng ngày, quản lý giao dịch tiền vào ra, ai mua, ngày mua, bao nhiêu, gói nào, dùng từ ngày nào đến ngày nào".

## Split (each one branch, one PR)
| # | change | contents |
|---|---|---|
| 1 | add-billing-core | tables, `api.*`, `report.*`, SQL tests (money/time); webhook route + env config; reconciliation service |
| 2 | add-billing-admin | admin "Thanh toán": ledger (in/out), filters by date/status/plan, totals per day/month, needs-review list, grant/revoke with reason, "Đối soát SePay" button, Excel export |
| 3 | add-billing-checkout | learner "Mua gói": 5 plan cards (price, list price struck, per-month), create order → QR + bank text + copy, 24 h countdown, status poll → "Đã mở đến hết ngày dd/mm/yyyy"; account badge "Còn N ngày" |
| 4 | add-content-gate | first 5 lessons/topics per corner free; others via `GET /api/learn/pack/:name` with access check; lock UI → sign in → buy |

## Data (05-source/database)
- `app.plan(code pk, months int check > 0, price_vnd bigint check > 0, list_price_vnd bigint, sort int, active bool)` with seeds:
  - m1 = 1 month, 89 000;
  - m3 = 3 months, 160 000 (list 267 000);
  - m6 = 6 months, 267 000 (list 534 000);
  - y1 = 12 months, 427 000 (list 1 068 000);
  - y3 = 36 months, 961 000 (list 3 204 000).
- `app.billing_order(id uuid, code text unique, user_id, plan_code, months, amount_vnd bigint, status pending|paid|cancelled, created_at, pay_by, paid_at, transaction_id)`.
- `app.bank_transaction(id bigserial, provider text, provider_id bigint, unique(provider, provider_id), gateway, account_number, direction in|out, amount_vnd bigint, content, code, reference_code, bank_time text, received_at timestamptz default now(), order_id, outcome matched|overpaid|underpaid|unmatched|outgoing|late)`.
- `app.access_period(id, user_id, order_id unique null, plan_code, starts_at, ends_at check > starts_at, source purchase|grant, created_by, revoked_at, revoke_reason)`.

## Functions (SECURITY DEFINER, `search_path = pg_catalog, app`, ≤ 40 lines each, one file each)
| function | caller | what it does |
|---|---|---|
| `api.create_billing_order(plan)` | learner | Returns `{code, amount, pay_by}`. Reuses the learner's open order for the same plan if it is unpaid and less than 24 h old. |
| `api.record_bank_transaction(provider, jsonb)` | webhook / reconcile, via `begin_service_request` | Idempotent; returns the outcome. Matching and period creation use `app.next_period(user, months)`. |
| `app.next_period(user, months)` | internal helper | Computes `start = greatest(now(), latest active ends_at)`. `ends_at = ((start at time zone VN)::date + months months + 1 day)::timestamp at time zone VN`, where "+ months months" uses `make_interval(months => n)`. |
| `api.grant_access(user, days or plan, reason)` / `api.revoke_access(period, reason)` | admin | Each call writes to the audit log. |
| `report.my_access` | learner | Active period, days left (VN dates), history. |
| `report.billing_ledger` | admin | Masked email, keyset paging. |
| `report.billing_totals` | admin | Totals per VN day/month. |

## Server (05-source/backend/server)
- `modules/billing/sepay-webhook/{route,service,db}.ts`:
  - Custom route, not through the Origin check.
  - Rejects without the key (401, constant-time compare).
  - Zod-parses the SePay payload; amount must be an integer.
  - Answers `{success:true}` 200 for recorded and duplicate transactions alike.
  - Body limit 16 KB, rate group `sync`.
- `modules/billing/{create-order,get-order,my-access}` (learner) and `modules/admin/{billing-ledger,billing-totals,grant-access,revoke-access,reconcile-sepay}`. One action per file per layer, per rule 14.
- `core/billing/sepay-client.ts`:
  - fetch `my.sepay.vn/userapi/transactions/list?since_id=` with a Bearer token from env;
  - timeout 15 s; parses the string amounts `"19689000.00"` to integer VND exactly, otherwise rejects.
- Config: `SEPAY_WEBHOOK_KEY` (≥ 32 chars, required in production), `SEPAY_API_TOKEN`, `BILLING_BANK_ACCOUNT`, `BILLING_BANK_CODE`, `BILLING_ACCOUNT_NAME`. If any is missing, billing routes answer `error.unavailable`.

## Tests (red first)
- **SQL:**
  - buy 1 month on 2027-01-31 → last day 2027-02-28;
  - leap year 2028-01-31 → 2028-02-29;
  - renewal while active continues from the old end;
  - after expiry a new period starts now;
  - duplicate `provider_id` → one period;
  - underpaid → no period, outcome underpaid;
  - overpaid → period + overpaid;
  - unknown code → unmatched;
  - outgoing → outgoing;
  - non-admin cannot read the ledger;
  - a learner sees only their own access.
- **Server:**
  - webhook without or with a wrong key → 401;
  - correct key → 200 success;
  - replay → still one period;
  - amount `"1000.50"` → rejected;
  - S1 never appears in logs (key redacted).
- **Time freeze:** SQL tests set the clock via `app.now_override` (a test-only GUC read by `app.now()`) so dates are deterministic.

## Owner setup (no secret in repo)
1. SePay → Cấu hình công ty → Cấu hình chung → "Nhận diện mã thanh toán":
   - prefix `CV`;
   - suffix 8 characters, letters and digits.
2. SePay → Webhooks → Thêm:
   - URL `https://<api-host>/api/billing/sepay-webhook`;
   - event "Có tiền vào" (optionally also money out, for the ledger);
   - authentication "API Key" = `SEPAY_WEBHOOK_KEY`;
   - "Tự động gửi lại khi lỗi" ON;
   - content type JSON.
3. Render env: `SEPAY_WEBHOOK_KEY`, `SEPAY_API_TOKEN`, `BILLING_BANK_ACCOUNT`, `BILLING_BANK_CODE`, `BILLING_ACCOUNT_NAME`. Local: the same keys in `.env.local` (git-ignored).

## Owner decisions 2026-11-15 (content gate + learning UX)
- HSK 1–2: fully free, no sign-in needed.
- HSK 3 → HSK 7–9: locked; the first 5 lessons/topics of each corner (vocabulary, sentences, practice, grammar, …) stay open as a preview; everything after needs sign-in + an active plan (server-checked, locked packs served by an authenticated endpoint).
- Interactive study board (home): show the open parts attractively; locked parts show a lock badge + "Mở khoá" leading to Mua gói.
- Learning start: every corner (sentences, practice, vocabulary) gets a "Bắt đầu học" button that offers the existing modes: flashcards (lật thẻ ghi nhớ), type Chinese (Việt → Trung), translate to Vietnamese (Trung → Việt), tiles, speaking.
- Scrolling: hide the browser scrollbar site-wide (scrolling by wheel/touch/keyboard unchanged) + an animated mouse "scroll" hint centred at the bottom; hidden at the end of the page, for reduced motion and quiet mode.
- Order agreed: content gate + checkout → admin Thanh toán → Start chooser → scroll hint → SEO → admin domain.

## Owner decisions 2026-11-17 (free accounts + first-purchase price)
- Admin "Miễn phí" switch per account (search by name/email): no end date, can be turned off, reason required, audited; a free account unlocks everything exactly like an active plan.
- First purchase: plan m1 costs 49 000 ₫ (list 89 000 ₫ struck) once per account — only while the account has never had a paid order; afterwards the normal price. The promo price is admin-editable. Server decides the price (never the browser).
- Class games (separate changes): teacher images stored in the teacher's own Google Drive (owner choice over local/R2); manual question entry besides Excel; new picture–word matching game; spin/flashlight games split into "pick a student" then "show question" with multi-line questions/answers; confetti on every correct answer as a game setting.
