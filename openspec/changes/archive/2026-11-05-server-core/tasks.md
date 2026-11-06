## Files
- 05-source/shared/schemas/src/api/{contract.ts,index.ts,<f>/index.ts,<f>/<a>.contract.ts} (11 actions), shared/schemas/src/index.ts
- 05-source/backend/server/src/core/{app/{app-deps,build-app,register-modules},auth/{auth-plugin,require-teacher},config/{load-config,secrets},db/pool (ping),http/{error-body,error-map,iso,route-from-contract,serialize-response},observability/{logger,redact},security/*}.ts
- 05-source/backend/server/src/modules/{classes,sessions,reports,health}/**, src/main.ts, vite.config.ts, package.json, tsconfig.json
- 05-source/backend/server/test/{helpers/test-app.ts,core/http-and-config.int.test.ts,<f>/<a>.int.test.ts}
- 05-source/shared/testing/{package.json (./db export),src/db/pg-harness.ts}
- package.json (server:start), versions.json (fastify 5.12.7, @fastify/helmet 13.2.0, @fastify/cors 11.3.1, @fastify/rate-limit 11.2.1, fastify-plugin 6.0.1)

## 1. Contracts
- [x] 1.1 `defineContract` + 11 contracts (strict in and out), barrels
## 2. Core
- [x] 2.1 config + secrets (exact origins; secrets never print), logger redaction, correlation id
- [x] 2.2 helmet/no-store, CORS, CSRF origin check, rate limit, auth seam (denyAll), requireTeacher
- [x] 2.3 route-from-contract, serialize-response, error-map (ERROR-CODES.md), one error handler
## 3. Modules
- [x] 3.1 route/service/db for every action (one SQL call each)
## 4. Checks
- [x] 4.1 `pnpm vitest run --project server` (40 tests: integration on PGlite, core, limits/roles) and `pnpm check`
- [x] 4.2 Built server smoke: `/api/health` → `{status:ok, db:down}` without DB; `/api/classes` → 401 with CSP

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] design · 2026-11-05 · design.md (contracts shared, one route builder, one error path, auth seam)
- [x] test · 2026-11-05 · one int test per action + core tests (PGlite harness, fake auth header in tests only)
- [x] build · 2026-11-05 · core + 11 modules; jobs moved to admin console change
- [x] verify · 2026-11-05 · pnpm check green (324 tests), server build 12 KB gzip, smoke ok
- [x] review · 2026-11-05 · security-reviewer PASS (0 High/Critical); fixed 2 Medium (rate presets applied per contract `rate`; TRUST_PROXY = hop count) + 6 Low (teacher-only role gate, bounded event payload, err serializer redacts deep, no sourcemap in dist, BETTER_AUTH_SECRET required in production, public health = status only)
- [x] ship · 2026-11-05 · 40 server tests; merged
