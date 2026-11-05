## ADDED Requirements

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
