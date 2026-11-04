## Why
The owner wants the data layer in PostgreSQL procedures, functions and views so data rules are easy to read and operate
in pgAdmin/DBeaver, and so the database itself enforces tenant isolation, append-only events and positive-only points (ADR-0006).

## What Changes
- New SQL migrations in `05-source/database/migrations/` (drafts in `draft/`, already run green on PostgreSQL 16; target 18):
  roles, `app` tables with RLS ENABLE + FORCE, `api.*` write functions, `report.*` read views, `maint.*` jobs, grants.
- The server role `classplay_app` gets only EXECUTE on `api.*` and SELECT on `report.*` — no table privileges.
- Data-layer test script (`test_core.sql`, 15 checks) runs in CI against a PostgreSQL service container.

## Out of scope
Better Auth tables and login flows (library-managed, spec `accounts`); Fastify routes; device sync client; game/selection logic
(stays in TypeScript `05-source/shared/domain`).

## Impact
- New: `05-source/database/`. No change to `05-source/shared/contracts`.
- CI: new job `db` (PostgreSQL 18 service). Ops: roles created once per environment by the DBA.
