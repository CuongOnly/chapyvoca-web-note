# Design

## Context

See proposal.md — Why. `CheckoutPage` fetches plans through the public `getBillingPlans` client, but its `usePlans` hook collapses failed results and has no retry action. The strict `getBillingPlansContract` rejects a missing `firstPriceVnd`; the working tree already makes that field default to `null` for older server responses. In local Vite, `/api` proxies to Fastify on `127.0.0.1:8787`; a deployed page relies on its hosted API route. The home study board renders a lesson-load error that tells learners to check the network, while the Learn view already pairs load errors with `LockedHelp` for locked levels.

## Goals / Non-Goals

**Goals:** tolerate older plan responses, make plan loading retryable, use neutral lesson-load copy, show lock guidance on the home board only while the learner lacks access, and keep failures actionable.

**Non-Goals:** diagnose infra by exposing raw errors, alter billing or entitlement APIs, or change prices and content.

## Interfaces

- `billingPlanSchema` — existing response schema; missing `firstPriceVnd` defaults to `null` in the existing working-tree change.
- `function usePlans(): { readonly plans: Plans; readonly retry: () => void }` — internal checkout state, same public API request.
- `function LockedHelp({ level }: { readonly level: string }): ReactNode` — shared lock guidance and navigation, moved from `learn-bits.tsx`.
- `function StudyBoard(): ReactNode` and `function CheckoutPage(): ReactNode` — existing route interfaces.

| File | Standards |
|---|---|
| `05-source/shared/schemas/src/api/billing/get-billing-plans.contract.ts` | TS-03, CC-13, SEC-01 |
| `05-source/frontend/app-classroom/src/routes/checkout/checkout-page.tsx` | UX-01, MOB-01, MOB-04, MOB-05, SEC-04, WCAG |
| `05-source/frontend/app-classroom/src/routes/checkout/i18n/vi.json`, `en.json` | UX-01, i18n |
| `05-source/frontend/app-classroom/src/routes/home/study-board.tsx` | UX-01, MOB-01, MOB-04, MOB-05, WCAG |
| `05-source/frontend/app-classroom/src/routes/shared/locked-help.tsx` | UX-01, MOB-04, SEC-04, WCAG |
| `05-source/frontend/app-classroom/src/routes/shared/locked-help.css` | MOB-04, WCAG |
| `05-source/frontend/app-classroom/src/routes/learn/learn.css` | MOB-04, WCAG |
| `05-source/frontend/app-classroom/src/routes/learn/learn-bits.tsx` | UX-01, SEC-04, WCAG |
| `05-source/frontend/app-classroom/src/i18n/vi.json`, `en.json` | i18n, UX-06 |
| `06-testing/20-e2e/checkout.e2e.devices.test.ts`, `zh-learning.e2e.devices.test.ts` | UX-01, MOB-01..05 |

## Reuse check

| Need | Existing module | Decision |
|---|---|---|
| Read prices | `api-client/src/endpoints/billing/get-billing-plans.api.ts` | Keep using the public validated request. |
| Accept old plan response | `schemas/.../get-billing-plans.contract.ts` | Keep `firstPriceVnd` optional via default `null`; test that normal prices still render. |
| Retry after price error | `checkout-page.tsx` → `usePlans` | Add a local retry trigger; no second API or global cache. |
| Explain locked HSK access | `learn-bits.tsx` → `LockedHelp`, `shared/pack-unlock.ts`, `shared/lock-i18n/*` | Move `LockedHelp` into `shared/locked-help.tsx` and reuse it from both views. |
| Navigate to plans | `app/router` route `/mua-goi` | Keep existing client navigation. |
| Lesson failure copy | `src/i18n/{vi,en}.json`, `home.board.error` | Replace wording only; do not classify the cause without evidence. |

## Rejected approaches

- “Google sign-in ‘worked’ in tests but hung on localhost … the `/api/auth/*` relay copied only set-cookie + content-type, so the OAuth 302 lost Location …” (`00-bootstrap/LESSONS.md`, 2026-11-09). Do not infer auth is the cause of plan loading: the current plan request is public and independent of sign-in.
- Do not show raw API or server errors to learners; keep the localized message neutral and actionable (SEC-04).

## Risks / Trade-offs

- A retry cannot repair a server or database outage; it gives the learner a safe next action while the underlying cause is investigated separately.
- Defaulting a missing promo field to `null` preserves base prices and removes only a discount the older server cannot report.
- Moving shared lock guidance can affect lazy chunks; keep imports one-way and smoke-load both `/` and `/hoc`.
- A locked learner may see both neutral load message and HSK unlock offer; offer is based on entitlement state, not load failure.

## Budgets

No new dependency, asset, or animation. Retry is user-triggered and the existing abort signal cancels stale requests. The checkout and home learning chunks remain subject to `pnpm check` size limits; keep touch targets at least 48 px (56 px for primary in-class actions) and support 320–1024 px widths and 200% text (MOB-01, MOB-04, MOB-05).


