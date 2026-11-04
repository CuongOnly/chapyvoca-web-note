## Files
- 05-source/database/** (one SQL object per file; skeleton files already name their object and source draft file)
- 05-source/backend/server/src/core/db/{pool,with-request,call-function,read-view}.ts
- 05-source/backend/server/src/modules/*/*/db.ts (one SQL call each)
- 05-source/backend/jobs/{purge-term,create-school}/db.ts
- 00-bootstrap/30-tools/db/{apply.mjs,run-sql-tests.mjs} (new: apply 00→60 in order, repeatable 40/50; run 90-tests)
- .github/workflows/ci.yml (add `db` job)
- 00-bootstrap/STATE.md (<= 3 lines)

## 1. Migrations
- [ ] 1.1 Split `draft/*.sql` into the numbered per-object files of `05-source/database` (header names the object); split `draft/test_core.sql` into `90-tests/{api,security,invariants}`
- [ ] 1.2 Check: on a fresh PostgreSQL 18, `pnpm db:apply && pnpm test:db` prints every check ok (same 15 checks as the draft)

## 2. CI
- [ ] 2.1 Add job `db` with a `postgres:18` service; runs the same two steps as 1.2
- [ ] 2.2 Check: `pnpm spec:validate && pnpm agents:check`

## 3. Server wrappers
- [ ] 3.1 `core/db/call-function.ts` + `read-view.ts` (generic, typed by Zod) and one `db.ts` per action; every call inside `withRequest` (begin_request first)
- [ ] 3.2 Check: `pnpm check` (unit test asserts a wrapper refuses to run without user + school)

## Phase log
- [x] plan · 2026-11-03 · proposal written
- [x] design · 2026-11-03 · design + draft code verified (see draft/)
- [ ] test
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
