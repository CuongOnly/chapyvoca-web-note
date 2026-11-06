## Files
- 05-source/database/** (one SQL object per file; skeleton files already name their object and source draft file)
- 05-source/database/apply-order.json (new: explicit apply order; every .sql must be listed)
- 05-source/backend/server/src/core/db/{pool,with-request,call-function,read-view}.ts + test/core/db.int.test.ts
- 00-bootstrap/30-tools/db/{apply.mjs,run-sql-tests.mjs,lib/apply-plan.mjs,lib/apply-plan.d.mts,lib/executor.mjs}
- .sqlfluff, eslint.config.js (ignore *.d.mts), package.json (db:apply, test:db), versions.json + server package.json (pg, zod, @electric-sql/pglite dev)
- Moved to server-core (need the HTTP contracts first): modules/*/*/db.ts, jobs/{purge-term,create-school}/db.ts
- .github/workflows/ci.yml (add `db` job)
- 00-bootstrap/STATE.md (<= 3 lines)

## 1. Migrations
- [x] 1.1 Split `draft/*.sql` into the numbered per-object files of `05-source/database` (header names the object); split `draft/test_core.sql` into `90-tests/{api,security,invariants}`
- [x] 1.2 Check: on a fresh PostgreSQL 18, `pnpm db:apply && pnpm test:db` prints every check ok (same 15 checks as the draft)

## 2. CI
- [x] 2.1 Add job `db` with a `postgres:18` service; runs the same two steps as 1.2
- [x] 2.2 Check: `pnpm spec:validate && pnpm agents:check`

## 3. Server wrappers
- [x] 3.1 `core/db/call-function.ts` + `read-view.ts` (generic, typed by Zod) and one `db.ts` per action; every call inside `withRequest` (begin_request first)
- [x] 3.2 Check: `pnpm check` (unit test asserts a wrapper refuses to run without user + school)

## Phase log
- [x] plan · 2026-11-03 · proposal written
- [x] design · 2026-11-03 · design + draft code verified (see draft/)
- [x] test · 2026-11-05 · 90-tests rewritten without psql (gset → pg_temp.fixture per file), 38 checks; core/db unit + PGlite integration
- [x] build · 2026-11-05 · drafts split one object per file; db:apply (ledger sha256, once/repeatable/seed); test:db (PGlite or TEST_DATABASE_URL *test*)
- [x] verify · 2026-11-05 · test:db 38/38 + idempotent re-apply on PostgreSQL 18.6 (PGlite 0.5.11); sqlfluff 4.5.0 clean; pnpm check green (292)
- [x] review · 2026-11-05 · self-review (reviewer subagents rate-limited): sync key now (school, device, seq); 'server' device id reserved; payload ≤ 4 KB; views list columns; wrappers accept only constant api./report. SQL with LIMIT
- [x] ship · 2026-11-05 · merged; live DB 192.168.24.2 waits for .env (db:ping → db:apply --roles --seed)
