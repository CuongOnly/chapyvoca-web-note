## Why
Owner (2026-11-08):
- Sign up and sign in with Google only (no password accounts), plus an onboarding form (display name, current HSK level, who you are); the name shows on the profile.
- Each HSK level is grouped by topic, and sentences are arranged into suitable topic groups.
- Finishing a section feeds a competition among learners. The website is public, not for one company.
- The UI/UX must be good, with notes on the HSK 3.0 update.

Size **L** (accounts + data layer + schemas), so it is split into 4 M changes that ship in order. Each is its own branch, review and merge.

## What Changes
| # | Change | Main content | Touches |
|---|---|---|---|
| 1 | `add-hsk-topic-groups` | The ~280 source topics are mapped to **8 topic groups** in the pack builder (keyword table, tested). On a level: group cards (progress ring, count) → sentences/words in the group. Vocabulary is grouped by "Bài". An **HSK 3.0 card** per level (band, official targets, what is new). | schemas (manifest), content tool, learn UI |
| 2 | `add-google-sign-in` | **Google first** (owner 2026-11-09): every account is created through Google (Better Auth's built-in Google provider), so the email is always verified by Google. A user MAY then add a password to that Google-linked account; there is no password-only sign-up. Admins keep password + TOTP and link their Google account. The "teacher" role still has to be granted by the admin; choosing "giáo viên" when signing up does NOT grant it. **Onboarding form** after the first sign-in: display name, current level (HSK 1–6, 7–9, or not started yet), who you are (student / university student / teacher / working person / other), goal (communication / HSK exam / work), minutes per day. The interactive Chinese board and the study corner open on the chosen level first. `/ca-nhan` page: edit the profile, level, XP, streak, sign out, delete account. | accounts, ADR-0017 (replaces password + TOTP), SEC review |
| 3 | `add-learner-cloud-progress` | The website is **public** (anyone in society). "Sync" = save progress to your account so it follows you between phone and computer, and so the leaderboard has data. Finishing a section (level × topic group) → `api.learner_complete_section` (idempotent). XP and streak are saved on the server. Without signing in you can still study; progress stays in the browser and is merged when you sign in. | data layer (tables + api + report + RLS) |
| 4 | `add-public-leaderboard` | **Public** leaderboard (no company): weekly XP + all-time, filter by HSK level and by group (students / university students / working people…), topic badges. Positive-only: **top 20 + your own rank**, no "bottom" list, hide-my-name option. Display names are checked (length, no links, no contact details). | report view, UI |

HSK 3.0 (GF0025-2021): 3 bands, 9 levels (7–9 together). Target cumulative words 500 / 1272 / 2245 / 3245 / 4316 / 5456 / 11092. Numbers are checked against the standard document in cp-design before they are written into the UI.

## Options
1. **Google OAuth via Better Auth + server leaderboard (chosen):** cost M×4. It reuses auth, RLS, `api.*`/`report.*` and the sunny UI. Risks: S1 (email; mitigated by never sending other people's emails to the browser and showing only the name) and account takeover if the Google account is lost (the admin role is granted only to listed emails, and Google 2-Step Verification is recommended).
2. Local nickname + share code, no accounts: cheap, but the board is easy to fake and there is no profile across devices. Rejected.
3. Open password sign-up without Google: the email is not verified and spam accounts are easy to create. Rejected.

## Owner setup
- Google OAuth Web client created (2026-11-09). The client ID and secret go only in `.env` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`), entered by the owner. Never in the repo.
- Redirect URIs: `http://localhost:8787/api/auth/callback/google` (dev) and `https://<domain>/api/auth/callback/google`. Authorized JS origins: `http://localhost:5173` and the domain.
- The secret was pasted into chat → rotate it ("Reset secret") before production.

## Out of scope
- AI chat, an official HSK mock exam, push notifications, friends/groups.
- Login with Facebook/Zalo.
- Syncing every SRS card (only section completions are synced).
