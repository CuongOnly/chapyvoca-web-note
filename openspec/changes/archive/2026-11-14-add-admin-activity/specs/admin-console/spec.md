## ADDED Requirements

### Requirement: Admins see who signs in, for how long, and who is online
The system SHALL record every real sign-in session (method, start, last activity, end) without IP addresses, tokens or plain emails, and SHALL show platform admins the session history with durations, the number of people online, and the registered users with masked emails.

#### Scenario: A learner signs in with Google and then signs out
- **WHEN** a learner completes Google sign-in and later signs out
- **THEN** the admin session history SHALL show one row with method "google" that was "online" and then becomes "signout" with an end time and a duration

#### Scenario: A forged session id is reported
- **WHEN** the session log is asked to start a session that does not exist in the auth store
- **THEN** no row SHALL be written

#### Scenario: A non-admin reads the activity views
- **WHEN** a teacher or learner request reads the session history, users or activity stats
- **THEN** the views SHALL return no rows and the HTTP endpoints SHALL answer 403

#### Scenario: Admin looks at registered users
- **WHEN** a platform admin opens "Người dùng & phiên"
- **THEN** each email SHALL appear only as its first letter plus `***@domain`, and online status SHALL be shown as text as well as color
