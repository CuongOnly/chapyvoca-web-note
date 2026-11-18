# Spec Delta

## ADDED Requirements

### Requirement: Admin two-step enrolment explains itself
The admin enrolment SHALL show where the enrolment code comes from and, once the key exists, numbered steps for adding it to an authenticator app with a copy button and the 6-digit code box.

#### Scenario: First admin enrols
- **WHEN** the admin submits a valid enrolment code
- **THEN** five numbered steps, the key grouped in fours with "Copy key", and the 6-digit box are shown
