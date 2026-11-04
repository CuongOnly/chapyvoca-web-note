# SQL — Tầng dữ liệu bằng function / procedure / view (PostgreSQL)

> Áp dụng ADR-0006. Ghi qua `api.*` (function), đọc qua `report.*` (view), việc định kỳ qua `maint.*` (procedure).

| ID | Rule | Máy kiểm |
|---|---|---|
| SQL-01 | One SQL object per file; file name = action name (`40-functions/api/start-session.sql` → `api.start_session`). | review, `pnpm new action` |
| SQL-02 | Every `api.*` function: `LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, app`; first statement checks permission (`app.assert_teacher`). | `90-tests/security` + sqlfluff rule list |
| SQL-03 | Owner role has no BYPASSRLS; every tenant table `ENABLE` + `FORCE ROW LEVEL SECURITY`; revoke PUBLIC EXECUTE on new functions. | `90-tests/security/*` |
| SQL-04 | Set-based statements only: no row-by-row loops (`FOR … LOOP` over a query) when one `INSERT … SELECT`/`UPDATE … FROM` works. | review |
| SQL-05 | Writes are idempotent: natural/idempotency keys + `ON CONFLICT DO NOTHING/UPDATE`; retries never double-count. | `90-tests/invariants/idempotent-sync` |
| SQL-06 | Invariants live in constraints first (CHECK, FK, UNIQUE, triggers), then in functions. A function check alone is not enough. | review |
| SQL-07 | Inputs capped (array lengths, text lengths) at the top of the function; raise SQLSTATE `22023` with a stable message key. | `90-tests/api/*` |
| SQL-08 | Errors use fixed SQLSTATEs mapped in ONE place (`ERROR-CODES.md` ↔ `core/http/error-map.ts`). Never leak internal messages to clients. | review |
| SQL-09 | Never build SQL from strings (`EXECUTE format(...)` only with `%I`/`%L` and only in migrations). TypeScript calls functions with bind parameters only. | ESLint (no template literals in `db.ts`), review |
| SQL-10 | Reads: keyset pagination (`WHERE (at, id) > ($1, $2) ORDER BY at, id LIMIT n`), never large `OFFSET`; every filter/join column indexed; check `EXPLAIN (ANALYZE, BUFFERS)` for new views. | review + perf test |
| SQL-11 | Append-only events; corrections are new events (`override.applied`). No UPDATE/DELETE outside `maint.*`. | trigger + test |
| SQL-12 | Functions ≤ 40 lines, one job; shared logic in `app.*` helpers. Jobs that must not overlap take `pg_try_advisory_xact_lock`. | sqlfluff + review |
| SQL-13 | Every function/view ships with tests in `90-tests` (happy path, permission denied, cap exceeded, invariant). | CI `db` job |
| SQL-14 | Style: lowercase keywords, snake_case names, explicit column lists (no `SELECT *` in views/functions), qualified schema names. | sqlfluff |
