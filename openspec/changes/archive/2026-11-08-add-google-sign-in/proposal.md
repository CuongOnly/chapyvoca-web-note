## Why
Part 2 of `add-zh-learner-league`. The owner wants learners to sign up and sign in with Google only, followed by a short profile form (display name, current HSK level, who they are). The chosen level drives what the interactive board shows.

## What Changes
See ADR-0017. In short:
- **Server:**
  - Better Auth Google provider and `learner` role (migration V0003).
  - A hook that refuses Google sessions for teachers and admins.
  - Learner path allowlist.
  - `app.learner_profiles` with RLS + `api.learner_save_profile` + `report.learner_profile`.
  - Contracts `get-learner-profile` / `save-learner-profile`.
- **Browser:**
  - `/ca-nhan` page: Google button, onboarding form, profile card.
  - Header chip shows the name.
  - Preferred level opens the learn corners, arcade and study board.

## Options
1. Better Auth Google + app-schema profile (chosen): no new library, RLS, one file per action.
2. Profile in Better Auth `additionalFields`: less SQL, but app data would sit in the auth schema and be editable through `/update-user`. Rejected.
3. Google Identity Services one-tap only: a new client script plus CSP changes. Rejected.

## Out of scope
- Account deletion, setting a password on a learner account, cloud progress (part 3), leaderboard (part 4).
