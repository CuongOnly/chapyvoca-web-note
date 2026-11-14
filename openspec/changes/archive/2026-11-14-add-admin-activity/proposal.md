## Why
Owner (2026-11-14): in the admin area, show the sign-in and sign-out history and how long each session lasted, how many people are online, and how many people have registered and who they are.

## What Changes
- **Session log:** new `app.session_log` table, one row per Better Auth session. It stores the session id (never the token), user, role, sign-in method, start, last seen, end and end reason. It stores no IP address, device or email.
- **Writes:**
  - Better Auth database hooks call `api.session_log_start` after a session is created and `api.session_log_end` after it is deleted (sign-out).
  - Both functions check `auth.session` themselves, so the server cannot invent rows.
  - The temporary session created at the password step, before TOTP, is skipped.
  - If logging fails, the error is swallowed and sign-in still works.
- **Presence:**
  - A signed-in learner's browser sends `POST /api/learner/presence` on load, every 2 minutes, and when the tab becomes visible again.
  - `api.session_log_seen` updates only the learner's own session, at most once every 60 s.
  - "Online" means an open session seen in the last 5 minutes.
- **Admin views (platform admin only):**
  - `report.admin_activity_stats` shows online now, accounts, learners, sign-ups today (Vietnam time) and in the last 7 days, and sign-ins today.
  - `report.admin_users` lists registered users with a masked email (`a***@domain`), role, HSK level, persona, Google link, join date, last activity, session count and online flag.
  - `report.admin_sessions` lists sessions with duration and state.
- **API:**
  - `GET /api/admin/activity`
  - `GET /api/admin/users` (≤ 2000)
  - `GET /api/admin/sessions` (≤ 300)
  - `POST /api/learner/presence`
- **Admin UI:** a new "Người dùng & phiên" tab.
  - Stat tiles; registered-user table with search; sign-in history table with a state filter.
  - Refreshes every 30 s while the tab is visible.
  - State is always written out as text (not color alone); tables scroll horizontally on phones.

## Options considered
1. Hooks + SQL-verified rows + heartbeat (chosen). The data comes from Better Auth itself, and the database refuses rows for sessions that do not exist.
2. Read `auth.session` directly: this keeps no history after sign-out and cannot measure duration.
3. Log from the HTTP layer: this would miss sessions that the library creates itself during OAuth callbacks.

## Impact
- Server: core/auth/{session-log,better-auth,session-resolver,auth-plugin}.ts, main.ts, 4 action modules.
- DB: 1 table, policies, 3 api functions, 3 report views, SQL tests.
- Clients: app-classroom `app/{account,presence}.ts`; app-admin `activity/*`, app.tsx, i18n, admin.css.
- Security: accounts (S1) are touched only through the session id. Emails are masked in SQL before they leave the database.
