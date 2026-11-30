# admin-console Specification

## Purpose
Website administration (ADR-0013): platform admins (role checked in the database, TOTP required) edit typed site settings, schools and teacher accounts in a separate /admin/ app with an audit log; the classroom applies the settings offline-first with one tiny version request.

## Requirements

### Requirement: Only platform admins configure the website
The `/admin` area and every settings write SHALL be available only to accounts with role `platform_admin`, checked on the server.

#### Scenario: Teacher opens the admin URL
- **WHEN** a signed-in teacher requests `/admin` or calls a settings write endpoint
- **THEN** the server SHALL answer 403 with an error key and no setting SHALL change

#### Scenario: Admin changes the default language
- **WHEN** a platform admin sets the default language to English
- **THEN** new visitors without a saved preference SHALL see English, and the change SHALL be recorded with who and when

### Requirement: Settings are validated and bounded
Every setting SHALL be validated by its registry schema, and import limits SHALL never exceed the hard caps in code.

#### Scenario: Limit above the hard cap
- **WHEN** an admin sets max import rows above the hard cap
- **THEN** the write SHALL be rejected with a field error and the previous value SHALL stay

### Requirement: Classroom keeps working offline
The client SHALL keep the last fetched settings and SHALL use them, or the code defaults, when offline.

#### Scenario: Lesson starts without network
- **WHEN** the app starts offline after having fetched settings before
- **THEN** it SHALL apply the cached settings without errors

### Requirement: Admin never weighs on the classroom
The admin interface SHALL be a separate application; the classroom application SHALL contain no admin code and SHALL fetch settings only when their version changed.

#### Scenario: Classroom bundle has no admin code
- **WHEN** the classroom app is built
- **THEN** no module from `05-source/frontend/app-admin` SHALL be in its output and the dependency check SHALL fail on any such import

#### Scenario: Unchanged settings cost one tiny request
- **WHEN** the classroom app starts online and settings and translations have not changed since the cached copy
- **THEN** it SHALL make exactly one version request and download no settings or dictionary payload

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

### Requirement: Platform admins configure validated discounts per plan
The system SHALL allow only platform admins to set an integer discount percentage from 0% to 99% for each billing plan, and SHALL record each successful change with the acting admin and time.

#### Scenario: Admin updates one plan discount
- **WHEN** a platform admin sets a valid discount for a plan
- **THEN** only that plan is updated and the audit log records who changed it and when

#### Scenario: Non-admin attempts to change a plan discount
- **WHEN** a teacher or learner submits a plan discount change
- **THEN** the server returns 403 and no plan price changes

#### Scenario: Discount would produce a price below the minimum
- **WHEN** a platform admin submits a discount whose calculated price is below 1,000 VND
- **THEN** the server rejects the change and the previous plan price remains
