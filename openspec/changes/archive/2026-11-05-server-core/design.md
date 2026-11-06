## Context
First real server (ADR-0005, ADR-0006): Fastify over the SQL data API shipped in db-data-layer. Accounts (Better Auth) come in server-auth.

## Decisions
- **Contracts are shared** (`shared/schemas/src/api/<f>/<a>.contract.ts`, `defineContract`): method, path (`/api/...`), auth, status, Zod params/query/body (all `.strict()`) and `.strict()` response. Server and api-client import the same object.
- **One route builder** (`core/http/route-from-contract.ts`): Zod-parse params/query/body (fail → 400 `error.validation`), `preHandler: requireTeacher` for `auth: "teacher"`, response re-parsed with the contract (unknown field → 500, never leaks).
- **One error path**: `setErrorHandler` → `mapDbError` (SQLSTATE → status + key, ERROR-CODES.md) → body `{ errorKey, correlationId }` only. 42501 → 404 (do not reveal existence). Errors logged once, pino redaction on.
- **Per action**: `route.ts` (teacherRoute/publicRoute) → `service.ts` (`withRequest(school, user)`) → `db.ts` (ONE constant SQL string: `select api.x($1…) as v` or `select … from report.y where … limit n`).
- **Auth seam**: `AuthResolver` injected into `buildApp`; `main.ts` uses `denyAll` until server-auth plugs Better Auth in (fail closed). Tests inject a header-based fake resolver.
- **Security plugins**: helmet (CSP default-src 'self', frame-ancestors 'none', HSTS, no-referrer) + `cache-control: no-store`; CORS exact origins with credentials; CSRF = Origin/Referer allowlist on every non-GET; `@fastify/rate-limit` global default with presets (login/reset/sync/default); server-generated correlation id (`x-correlation-id`).
- **Build**: `vite build` (SSR) → `dist/main.js` (12 KB gzip); npm deps external, workspace packages bundled.

## Reuse
withRequest/callFunction/readView/pool (db-data-layer), Result-free (expected failures are HTTP codes at this layer), PGlite harness (`@classplay/testing/db`).

## Rejected
- Fastify JSON-schema validation from Zod (double source of truth); Zod once in the route builder is simpler.
- Trusting an incoming `x-request-id` (spoofable in logs).
- Jobs (`create-school`, `purge-term`) here: they need the maint role + platform admin flow → admin console change.
