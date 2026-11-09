## ADDED Requirements

### Requirement: Learners sign in with an email code
A visitor SHALL be able to create a learner account and sign in by receiving a 6-digit code at their email address. The code SHALL expire after 5 minutes and allow at most 3 attempts. The code SHALL never be written to logs. Privileged roles SHALL never receive a session through this path.

#### Scenario: First email sign-in
- **WHEN** a new visitor enters their email and the code they received
- **THEN** a learner account is created and the onboarding form opens
