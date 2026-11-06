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
