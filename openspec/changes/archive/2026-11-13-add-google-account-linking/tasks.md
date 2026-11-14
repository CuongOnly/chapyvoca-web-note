## Files
- `package.json`
- `00-bootstrap/30-tools/db/check-auth-env.mjs`
- `05-source/shared/schemas/src/api/learner/get-learner-profile.contract.ts`
- `05-source/backend/server/src/core/auth/better-auth.ts`
- `05-source/backend/server/src/modules/learner/get-learner-profile/service.ts`
- `05-source/backend/server/test/learner/google-flow.int.test.ts`
- `05-source/frontend/api-client/src/endpoints/auth/sign-in-google.api.ts`
- `05-source/frontend/api-client/src/endpoints/auth/test/auth.test.ts`
- `05-source/frontend/app-classroom/src/app/account.ts`
- `05-source/frontend/app-classroom/src/routes/site/site-icons.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site-header.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site.css`
- `05-source/frontend/app-classroom/src/routes/account/account-page.tsx`
- `05-source/frontend/app-classroom/src/routes/account/account.css`
- `05-source/frontend/app-classroom/src/i18n/vi.json`
- `05-source/frontend/app-classroom/src/i18n/en.json`
- `06-testing/60-repo-gates/vercel-google-auth.test.ts`
- `06-testing/20-e2e/account.e2e.devices.test.ts`
- `09-docs/INDEX.md`

## 1. Backend account linking & OAuth check tool
- [x] 1.1 Add `00-bootstrap/30-tools/db/check-auth-env.mjs` + `pnpm auth:check` in `package.json` (validates env, prints Google Console Origin + Callback URL, never prints secrets).
- [x] 1.2 Enable `accountLinking: { enabled: true, trustedProviders: ["google"], allowDifferentEmails: false }` in `better-auth.ts` while keeping `social-guard` refusal for non-learners; return `googleLinked` in `get-learner-profile`.
- [x] 1.3 Check: `pnpm --filter @classplay/schemas typecheck && pnpm --filter @classplay/server test`

## 2. Frontend one-click Google sign-in & linked status UI
- [x] 2.1 Harden `signInWithGoogle` with `safeInternalPath`, store `googleLinked` in `app/account.ts`, and share `GoogleMark` in `routes/site/site-icons.tsx`.
- [x] 2.2 Add one-click Google sign-in button in `SiteHeader` (guest state, returns to current path) and Google linked badge / link button in `AccountPage` (`/ca-nhan`), plus `vi.json`/`en.json` keys.
- [x] 2.3 Check: `pnpm check` && `pnpm test:devices`

## Phase log
- [x] plan · 2026-11-13 · 3-part plan (OAuth check CLI, learner Google account linking + status badge, header one-click Google sign-in); approved by owner
- [x] design · 2026-11-13 · interfaces, reuse table, 19 files listed, spec validated
- [x] test · 2026-11-13 · added unit, integration, repo-gate, and e2e device tests for Google OAuth check, account linking, and header sign-in
- [x] build · 2026-11-13 · implemented check-auth-env.mjs, Better Auth accountLinking, getLearnerProfile googleLinked, safeInternalPath, header Google button, and account badge
- [x] verify · 2026-11-13 · pnpm check (typecheck 16/16, lint 0, boundaries 0, test 97/97, size pass), pnpm auth:check pass, account.e2e.devices.test.ts 6/6 pass
- [x] review · 2026-11-13 · security-reviewer PASS, perf-reviewer PASS
- [x] ship · 2026-11-13 · archived spec deltas into openspec/specs/google-sign-in/spec.md, updated STATE.md
