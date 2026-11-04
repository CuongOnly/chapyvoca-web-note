## Layout
| Schema | Holds | Who can use it |
|---|---|---|
| `app` | tables, sequences, helpers, RLS policies | owner only (app gets EXECUTE on `current_school()`/`current_user_id()` because RLS checks them as the caller) |
| `api` | write/command functions | `classplay_app` EXECUTE |
| `report` | read views | `classplay_app` SELECT |
| `maint` | onboarding + term-end purge | `classplay_maint` only |

## Security model
- Every request transaction starts with `select api.begin_request(school_id, user_id)` after Better Auth verified the session.
- `api.*` are SECURITY DEFINER with `search_path = pg_catalog, app`, owned by `classplay_owner` which has **no BYPASSRLS**;
  all tables use `FORCE ROW LEVEL SECURITY`, so definer functions and views still see only the current school.
- Class-level ownership: `app.assert_teacher(class)` inside every function (school isolation alone is not enough).
- `PUBLIC` EXECUTE on functions is revoked (PostgreSQL grants it by default).

## Invariants enforced by the database
- Append-only `app.events`: trigger blocks UPDATE, DELETE, TRUNCATE; only `maint.purge_class` sets `app.purge=on`.
- Positive-only: `api.award_points` raises `positive_only`; CHECK `points_positive_only` also rejects synced device events.
- Idempotent sync: `unique (device_id, seq)` + `on conflict do nothing`; re-sending a batch returns 0.
- Undo = `override.applied` event targeting `(deviceId, seq)`; `report.active_events` hides overridden rows.
- Input caps: roster ≤ 80 rows, sync batch ≤ 500 events, text lengths checked.

## Rejected approaches
- SECURITY INVOKER functions: the app role would need INSERT on tables, so it could bypass the API.
- Business/game logic in PL/pgSQL: duplicates `05-source/shared/domain`, which must run offline in the browser.
- ORM-generated tables (Drizzle and similar): RLS, FORCE and grants are easy to miss; migrations stay hand-reviewed SQL and TypeScript only calls `api.*`/`report.*` through per-action `db.ts` (ADR-0008).

## Budgets
Server only; no client bundle impact.
