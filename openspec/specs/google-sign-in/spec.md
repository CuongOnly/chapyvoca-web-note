# google-sign-in Specification

## Purpose
Learner accounts through Google sign-in (role learner, no TOTP bypass for privileged roles) with an onboarding profile that sets the preferred HSK level.

## Requirements

### Requirement: Learners sign up with Google
A visitor SHALL be able to create a learner account with Google or link an existing learner account whose verified email matches the Google account. Email password sign-up SHALL stay disabled. Learner sessions SHALL reach only learner endpoints and the session endpoints. The Google sign-in entry point SHALL be integrated into the header Learner/Personal capsule and `/ca-nhan`, and the learner's Google profile image SHALL be used as their default avatar when available.

#### Scenario: Start Google sign-in
- **WHEN** a guest presses "Tiếp tục với Google"
- **THEN** the server returns a Google authorization URL whose redirect is `<PUBLIC_URL>/api/auth/callback/google`

#### Scenario: Start Google sign-in from any public page
- **WHEN** a guest clicks the learner personal capsule on the site header and presses the Google sign-in action on `/ca-nhan`
- **THEN** the server returns a Google authorization URL whose redirect is `<PUBLIC_URL>/api/auth/callback/google` without a separate standalone Google button cluttering the header

#### Scenario: Existing learner account links with Google on matching verified email
- **WHEN** a learner signs in with Google using the same verified email as their existing learner account
- **THEN** the Google identity is linked to that learner account and `GET /api/learner/profile` reports `googleLinked: true` without exposing the email address

#### Scenario: Google profile picture is used as default avatar and learners can switch or sign out of Google
- **WHEN** a learner signs in with a Google account that has a `*.googleusercontent.com` profile picture
- **THEN** `GET /api/learner/profile` returns `googleImage` (and never the email), the header learner capsule and `/ca-nhan` render that Google avatar as the default avatar, and `/ca-nhan` provides both "Đổi tài khoản Google" and "Đăng xuất" actions

### Requirement: Privileged accounts cannot skip TOTP through Google
A session created through a social provider SHALL be refused for every role other than learner.

#### Scenario: Admin tries Google
- **WHEN** a platform_admin completes Google sign-in
- **THEN** no session is created and the profile page explains that admins sign in with password + code

### Requirement: Onboarding profile
After the first Google sign-in, a learner SHALL complete a profile: display name (2–40 characters, no links or contact details), current HSK level, who they are, goal and minutes per day. The chosen level SHALL open the learn corners and the study board. No endpoint SHALL return the login email.

#### Scenario: New learner
- **WHEN** a new learner saves the name "Nguyễn Thử" at HSK 3
- **THEN** the header shows "Nguyễn Thử" and the sentence corner opens at HSK 3

### Requirement: Google OAuth configuration check
The repository SHALL provide a configuration check command that validates required Google OAuth and Better Auth environment variables and prints the exact Authorized JavaScript Origin and Redirect URI without printing secret values.

#### Scenario: Check configuration without leaking secrets
- **WHEN** the operator runs `pnpm auth:check`
- **THEN** the output reports whether `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BETTER_AUTH_SECRET`, and `AUTH_DATABASE_URL` are valid and prints `<PUBLIC_URL>/api/auth/callback/google`, without printing any secret value
