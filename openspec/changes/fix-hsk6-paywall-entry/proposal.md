# Proposal

## Why

Learners can reach `/mua-goi` after Google sign-in and still see “Chưa tải được bảng giá.” The checkout requests a public plans endpoint independently of login, but the page collapses failed responses and rejected requests into the same message. One concrete compatibility failure is a server response without `firstPriceVnd`: the strict response schema rejects the entire plan list. The home study board's lesson error also says to check the network even though, locally, `/api` is proxied to a separate Fastify process and, on the website, it depends on the deployed API route. HSK 6 lock guidance is missing from the home board.

## What Changes

- Keep public plan loading independent of sign-in and let learners retry after a failed request.
- Accept older public plan responses that omit the first-purchase price as having no first-purchase discount.
- Use neutral lesson-load error copy that does not guess whether the cause is connectivity, local API availability, or the hosted service.
- Reuse the existing locked-level message on the home study board so locked HSK 6 explains the harder vocabulary and offers “Tiến hành mở khóa” to open `/mua-goi`.

## Options

- **A — Duplicate lock UI and add ad hoc plan requests:** quick, but duplicates existing behavior and bypasses shared request validation.
- **B — Reuse the public billing client and existing `LoadState` lock UI (chosen):** improve current request and error states; low risk and consistent with the Learn view and `/mua-goi`.
- **C — Add a billing diagnostic endpoint:** could identify backend causes, but adds API/database scope and is unnecessary for the missing optional field.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `paywall`: define resilient public plan loading, compatibility with older plan responses, and learner-facing navigation from locked HSK content to available plans.

## Impact

Expected scope: `05-source/shared/schemas` billing response schema and `05-source/frontend/app-classroom` checkout and home study board, related i18n and tests. No frozen `shared/contracts`, API route, database, or dependency change is planned. The older-server compatibility default is already present in the working tree; retain it and cover it with a checkout regression case.

**Out of scope:** changing plan prices, payment processing, authentication, entitlement rules, or lesson content.
