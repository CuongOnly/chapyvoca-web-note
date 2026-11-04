## ADDED Requirements

### Requirement: Teacher sign-in requires a second factor
Teacher sessions SHALL only be issued after a valid TOTP or recovery code (spec accounts).

#### Scenario: Password without TOTP
- **WHEN** a teacher submits a correct password and no second factor
- **THEN** no session cookie SHALL be set
