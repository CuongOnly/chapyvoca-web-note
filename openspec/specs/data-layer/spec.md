# data-layer Specification

## Purpose
PostgreSQL data layer (ADR-0006): tables in `app` with forced row-level security per school, writes only through `api.*` SECURITY DEFINER functions, reads through `report.*` views, append-only events with idempotent device sync, positive-only points and term-end purge via `maint.*`.

## Requirements

### Requirement: The application reaches data only through the data API
The application database role SHALL have EXECUTE on `api.*` functions and SELECT on `report.*` views only, and SHALL have no privileges on tables.

#### Scenario: Direct table access is refused
- **WHEN** the application role runs `select * from app.events` or inserts into any `app` table
- **THEN** PostgreSQL SHALL raise SQLSTATE 42501

#### Scenario: Maintenance procedures are not callable by the app
- **WHEN** the application role calls `maint.purge_class`
- **THEN** PostgreSQL SHALL raise SQLSTATE 42501

### Requirement: Every request is scoped to one school and one user
Each request transaction SHALL call `api.begin_request(school_id, user_id)` first; without it, `report.*` views SHALL return no rows.

#### Scenario: Other school's data is invisible
- **WHEN** a request is scoped to school B
- **THEN** `report.*` views SHALL return no rows belonging to school A, and `api.*` calls on school A's classes SHALL raise 42501

#### Scenario: Only the class teacher can write
- **WHEN** a user of the same school who is not a teacher of the class calls `api.start_session` for it
- **THEN** the call SHALL raise 42501

### Requirement: Events are append-only and sync is idempotent
`app.events` SHALL reject UPDATE, DELETE and TRUNCATE except inside `maint.purge_class`, and SHALL ignore events whose `(school_id, device_id, seq)` already exists (the same device id in another school never collides).

#### Scenario: Re-sending a batch
- **WHEN** a device sends the same batch of events twice
- **THEN** the second `api.sync_events` call SHALL return 0 and store nothing

#### Scenario: Correction by appending
- **WHEN** a teacher undoes an award with `api.undo_event`
- **THEN** an `override.applied` event SHALL be appended and `report.team_totals` SHALL no longer count the award

### Requirement: Points can never be negative in storage
Both `api.award_points` and any synced `points.awarded` event SHALL be rejected when points are negative or not an integer.

#### Scenario: Negative points from a device
- **WHEN** a device syncs a `points.awarded` event with `"points": -3`
- **THEN** the insert SHALL fail with SQLSTATE 23514

### Requirement: Term-end purge
`maint.purge_class(school, class)` SHALL delete the class's events, sessions, students and teams in one transaction.

#### Scenario: Purge leaves nothing behind
- **WHEN** the maintenance job purges a class
- **THEN** `report.session_timeline` for that class SHALL return no rows
