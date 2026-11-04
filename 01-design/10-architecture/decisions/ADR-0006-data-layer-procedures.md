# ADR-0006 — Data layer in PostgreSQL functions, procedures and views

Status: Accepted (owner decision) · Date: 2026-11-03 · Extends: ADR-0005 · Change: `openspec/changes/db-data-layer`

## Context
The owner wants data handling to be easy to see and operate directly in the database. Scope agreed: **data layer only**.

## Decision
| Lives in PostgreSQL | Stays in TypeScript |
|---|---|
| Writes: `api.*` functions (create class, import roster, start session, record events, award points, undo) | Login, passwords, MFA, sessions — Better Auth (ADR-0005) |
| Reads: `report.*` views (team totals, student calls, session timeline) | Student selection, game rules, turn flow — `05-source/shared/domain` (must run offline in the browser) |
| Jobs: `maint.*` (onboard school, term-end purge) | HTTP, validation of request shape (Zod), rendering |
| Invariants: append-only events, positive-only points, tenant isolation (RLS ENABLE + FORCE), idempotent sync | |

Rules for agents (also in `.rulesync/rules/overview.md`):
1. The server talks to the database only via `api.*` (EXECUTE) and `report.*` (SELECT). No table grants, no raw INSERT/UPDATE from TypeScript.
2. Every request transaction starts with `api.begin_request(school_id, user_id)`.
3. `api.*` functions: `SECURITY DEFINER`, `SET search_path = pg_catalog, app`, call `app.assert_teacher(...)`, ≤ 40 lines, one job each.
4. Owner role never gets `BYPASSRLS`; every tenant table has `FORCE ROW LEVEL SECURITY`; revoke PUBLIC EXECUTE on new functions.
5. Schema changes are reviewed SQL migration files; each new function/view ships with checks in `db/tests/`.
6. No game or selection logic in PL/pgSQL.

## Why SECURITY DEFINER (not INVOKER)
With INVOKER the app role would need INSERT/SELECT on tables and could skip the API. DEFINER is safe here because the owner
has no BYPASSRLS and RLS is FORCEd, so tenant filtering still applies inside every function and view. Verified by the 15 checks in
`openspec/changes/db-data-layer/draft/test_core.sql` (run green on PostgreSQL 16.15; target 18).

## Consequences
+ Data rules are readable in one place (`\df api.*`, `\dv report.*`), and enforced even if server code has a bug.
+ Operators can inspect reports with any SQL client using a read-only role.
− PL/pgSQL is a second language in the repo; keep it small and tested. (Drizzle later dropped by ADR-0008: typed `pg` wrappers per action.)
− RLS policy helpers (`app.current_school()`, `app.current_user_id()`) must stay EXECUTE-able by the app role (policies are checked as the caller).
