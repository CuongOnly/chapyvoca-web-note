# ADR-0017: Learner accounts through Google sign-in

Status: Accepted (owner, 2026-11-08/09: "đăng nhập Google dùng hoàn toàn tất cả bằng gmail…", "admin dùng tài khoản mật khẩu được… nhưng cần liên kết với google", "không tạo tài khoản mật khẩu")
Changes: openspec/changes/add-google-sign-in (part 2 of add-zh-learner-league)
Extends: ADR-0005 (Better Auth), ADR-0006 (data layer), ADR-0015 (Chinese zone)

## Context
ChapyVoca is public: anyone can learn Chinese on it. Learners need an account that follows them between devices and later feeds a public leaderboard. Until now there were only teacher and admin accounts (password + mandatory TOTP, no sign-up). The owner wants learners to sign up with Google only, and wants no password sign-up.

## Decision
1. **Google sign-in through the built-in Better Auth provider.**
   - No new library.
   - The client ID and secret come only from `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the server environment. They must be set as a pair, never sit in the repo, and never reach the browser.
   - The callback is `<PUBLIC_URL>/api/auth/callback/google`.
2. **New role `learner`.**
   - A Google sign-up creates a learner; the column default and the Better Auth default are both `learner`.
   - Teachers and admins are still created by the console with an explicit role.
   - A learner has no school and no TOTP.
   - Learners can reach only `/api/learner/*` and the session endpoints (`sign-out`, `sign-in/social`, `callback/google`; not `get-session`, which would return the email).
3. **Privileged accounts never get a Google session.**
   - The Better Auth TOTP plugin only gates email sign-in. A teacher or admin signing in with Google would therefore skip TOTP.
   - A `session.create.before` hook refuses sessions created on social paths for any role other than `learner`.
   - Automatic account linking is off, and an `account.create.before` hook refuses any non-password provider account for non-learners. A Google identity can therefore never attach to a teacher/admin account, even though the owner asked for admin linking: with trusted linking, an unverified Google email could take over an account (security review, 2026-11-09). Privileged users keep signing in with password + TOTP.
   - OAuth tokens are stored encrypted (`encryptOAuthTokens`). The `/api/auth/*` query strings (`code`, `state`) are dropped from request logs.
   - The page tells them so (`?loi=google`).
4. **No password sign-up.**
   - Email sign-up stays disabled.
   - Adding a password to a Google-linked account is a later, optional change.
5. **Profile in the app schema (ADR-0006).**
   - `app.learner_profiles` stores display name, HSK level, persona, goal, minutes per day and hide-name. It never stores the email.
   - RLS limits each row to its owner.
   - Writes go only through `api.learner_save_profile` after `api.begin_learner_request`. The database checks the `learner` role itself.
6. **Browser.**
   - `/ca-nhan` shows Google sign-in, the onboarding form, then the profile.
   - The header chip shows the display name.
   - The chosen HSK level (copy in the `hskLevel` preference, not S1) opens the study board, the learn corners and the arcade at that level.
   - The api-client is lazy-loaded.
   - Classroom mode makes no calls.

## Consequences
- **Gains:** one-tap sign-up with an email verified by Google, no learner passwords to protect, and a base for cloud progress (part 3) and the leaderboard (part 4).
- **Costs:**
  - Depends on Google availability. Without the keys, Google sign-in is off and the site still works for guests.
  - The login email (S1) sits in `auth."user"` as before. It is never returned by learner endpoints or shown on pages.
- **Follow-ups:**
  - Account deletion from `/ca-nhan` (Decree 356 data-subject rights).
  - Optional password for Google-linked learners.
  - Production redirect URI and secret rotation; the secret was shared in chat on 2026-11-09.
