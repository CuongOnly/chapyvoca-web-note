## Files
- `05-source/shared/schemas/src/api/learner/get-learner-profile.contract.ts`
- `05-source/backend/server/src/core/auth/auth-plugin.ts`
- `05-source/backend/server/src/core/auth/session-resolver.ts`
- `05-source/backend/server/src/modules/learner/get-learner-profile/service.ts`
- `05-source/backend/server/test/learner/google-flow.int.test.ts`
- `05-source/frontend/app-classroom/vite.config.ts`
- `05-source/frontend/app-classroom/src/app/account.ts`
- `05-source/frontend/app-classroom/src/routes/site/site-icons.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site-header.tsx`
- `05-source/frontend/app-classroom/src/routes/site/site.css`
- `05-source/frontend/app-classroom/src/routes/account/account-page.tsx`
- `05-source/frontend/app-classroom/src/routes/account/account.css`
- `05-source/frontend/app-classroom/src/routes/home/home.css`
- `05-source/frontend/app-classroom/src/routes/learn/learn.css`
- `05-source/frontend/app-classroom/src/i18n/vi.json`
- `05-source/frontend/app-classroom/src/i18n/en.json`
- `06-testing/20-e2e/account.e2e.devices.test.ts`
- `09-docs/INDEX.md`

## 1. Backend & Contract: Google Avatar (`googleImage`)
- [x] 1.1 Add `googleImage: z.url().max(500).nullable().optional()` to `getLearnerProfileContract` and `image?: string | null` to `AuthUser` (`auth-plugin.ts`, `session-resolver.ts`, `get-learner-profile/service.ts`), sanitizing only `https://*.googleusercontent.com` URLs.
- [x] 1.2 Check: `pnpm --filter @classplay/schemas typecheck && pnpm --filter @classplay/server test`

## 2. Frontend: Learner Capsule Integration, Google Avatar, Switch/Sign-Out & Modern Tactile Bento UI
- [x] 2.1 Update `vite.config.ts` CSP `img-src` to allow `https://*.googleusercontent.com`; update `app/account.ts` with `googleImage` and `switchGoogleAccount`.
- [x] 2.2 Integrate Google badge & Google avatar into `SiteHeader` Learner Capsule (`.sh-learner`), removing the separate `.sh-google` button; redesign `AccountPage` (`/ca-nhan`) into a Modern Bento Profile Dashboard with Google avatar, "Đổi tài khoản Google", and "Đăng xuất".
- [x] 2.3 Refresh `site.css`, `account.css`, `home.css`, and `learn.css` with Modern Tactile Bento surfaces (refined 1.5–2px borders, top inner specular highlight, layered soft elevation, tabular-nums stats).
- [x] 2.4 Check: `pnpm check` && `pnpm test:devices`

## Phase log
- [x] plan · 2026-11-13 · proposed modernize-google-account-ui (Google avatar, learner icon integration, switch/sign-out Google account, Modern Tactile Bento UI refresh); approved by owner
- [x] design · 2026-11-13 · interfaces, reuse check, CSP & security constraints, spec delta validated
- [x] test · 2026-11-13 · updated google-flow.int.test.ts and account.e2e.devices.test.ts for googleImage, header learner capsule, switch/sign-out Google account
- [x] build · 2026-11-13 · implemented googleImage contract + sanitization, CSP img-src, switchGoogleAccount, learner capsule Google badge/avatar, Bento AccountPage and CSS refresh
- [x] verify · 2026-11-13 · typecheck 16/16, lint 0, boundaries 0, i18n/tokens pass, google-flow 4/4, build+scan-bundle+size pass, account/landing device tests 26/26 pass
- [x] review · 2026-11-13 · security-reviewer PASS, perf-reviewer PASS
- [x] ship · 2026-11-13 · archived spec delta into openspec/specs/google-sign-in/spec.md, updated STATE.md and docs index
