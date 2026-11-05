# storage-local Specification

## Purpose
Offline-first local storage on the teacher device: class, event and question repositories behind ports (memory + IndexedDB/Dexie, one contract suite), validated writes, idempotent event log in HLC order, and a versioned class backup file.

## Requirements


### Requirement: Same behaviour for every repository
Every repository implementation SHALL pass the same contract suite.

#### Scenario: Memory and Dexie agree
- **WHEN** the contract suite runs against memory and Dexie stores
- **THEN** both SHALL pass identical scenarios

### Requirement: Class data survives reloads
Classes, students and teams saved by the teacher SHALL be readable after the page reloads.

#### Scenario: Save, reopen, read
- **WHEN** a class with students and teams is saved and the store is reopened on the same database
- **THEN** `get` SHALL return an equal record and `list` SHALL include its summary

### Requirement: Event log is append-only and idempotent
Appending the same event twice (same deviceId and seq) SHALL store it once; events of a session SHALL come back in HLC order.

#### Scenario: Duplicate append
- **WHEN** an event is appended twice and the session is listed
- **THEN** exactly one copy SHALL be returned

#### Scenario: Unsynced events
- **WHEN** events are appended and some are marked synced
- **THEN** `unsynced` SHALL return only the rest, oldest first

### Requirement: Stored data is validated
Writes and imports SHALL be validated with Zod; invalid or hostile input SHALL return an error and change nothing.

#### Scenario: Hostile import file
- **WHEN** `importClass` receives JSON with `__proto__` keys, unknown columns (for example `password`) or a wrong format tag
- **THEN** it SHALL return an error and the store SHALL be unchanged

### Requirement: Classes round-trip through a backup file
`exportClass` followed by `importClass` SHALL reproduce the class exactly.

#### Scenario: Export then import into an empty store
- **WHEN** a class is exported and imported into an empty store
- **THEN** `get` SHALL return a record equal to the original
