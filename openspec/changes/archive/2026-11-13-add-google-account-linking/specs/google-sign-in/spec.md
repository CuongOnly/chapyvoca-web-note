## MODIFIED Requirements

### Requirement: Learners sign up with Google
A visitor SHALL be able to create a learner account with Google or link an existing learner account whose verified email matches the Google account. Email password sign-up SHALL stay disabled. Learner sessions SHALL reach only learner endpoints and the session endpoints.

#### Scenario: Start Google sign-in
- **WHEN** a guest presses "Tiếp tục với Google"
- **THEN** the server returns a Google authorization URL whose redirect is `<PUBLIC_URL>/api/auth/callback/google`

#### Scenario: Start Google sign-in from any public page
- **WHEN** a guest presses the Google sign-in action on the site header or `/ca-nhan`
- **THEN** the server returns a Google authorization URL whose redirect is `<PUBLIC_URL>/api/auth/callback/google` and returns the learner to the originating internal path after sign-in

#### Scenario: Existing learner account links with Google on matching verified email
- **WHEN** a learner signs in with Google using the same verified email as their existing learner account
- **THEN** the Google identity is linked to that learner account and `GET /api/learner/profile` reports `googleLinked: true` without exposing the email address

## ADDED Requirements

### Requirement: Google OAuth configuration check
The repository SHALL provide a configuration check command that validates required Google OAuth and Better Auth environment variables and prints the exact Authorized JavaScript Origin and Redirect URI without printing secret values.

#### Scenario: Check configuration without leaking secrets
- **WHEN** the operator runs `pnpm auth:check`
- **THEN** the output reports whether `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BETTER_AUTH_SECRET`, and `AUTH_DATABASE_URL` are valid and prints `<PUBLIC_URL>/api/auth/callback/google`, without printing any secret value
