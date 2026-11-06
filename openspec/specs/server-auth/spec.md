# server-auth Specification

## Purpose
Teacher sign-in on the server with Better Auth: Argon2id passwords, no self sign-up, TOTP required before any API call (first enrolment needs an admin-issued one-time code), per-account lockout, session token only in an httpOnly SameSite=Lax cookie, and a separate database role and schema for accounts.

## Requirements

### Requirement: Teacher sign-in requires a second factor
Teacher sessions SHALL only be issued after a valid TOTP or recovery code (spec accounts).

#### Scenario: Password without TOTP
- **WHEN** a teacher submits a correct password and no second factor
- **THEN** no session cookie SHALL be set
