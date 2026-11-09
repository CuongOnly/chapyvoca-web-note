# google-sign-in Specification

## Purpose
Learner accounts through Google sign-in (role learner, no TOTP bypass for privileged roles) with an onboarding profile that sets the preferred HSK level.

## Requirements

### Requirement: Learners sign up with Google
A visitor SHALL be able to create a learner account with Google only. Email sign-up SHALL stay disabled. Learner sessions SHALL reach only learner endpoints and the session endpoints.

#### Scenario: Start Google sign-in
- **WHEN** a guest presses "Tiếp tục với Google"
- **THEN** the server returns a Google authorization URL whose redirect is `<PUBLIC_URL>/api/auth/callback/google`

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
