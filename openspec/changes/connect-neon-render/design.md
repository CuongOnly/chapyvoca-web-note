# Design

## Scope

Phase 1 only: deploy the existing Fastify server to the supplied Render service and document Neon production readiness. Vercel, Cloudflare, custom-domain cutover, and GitHub deployment automation belong to separate follow-up changes.

## Decisions

### Render service

- Use the existing service URL `https://chapyvoca.onrender.com`; preserve the existing Native Node runtime shown by its deploy logs. Do not switch this service to Docker, create a second service, or rename it through a Blueprint.
- Pin Render's native runtime to Node `24.22.1`, matching the supplied deploy log, and use Corepack with the root `pnpm@10.18.0` packageManager pin. Install the frozen workspace lockfile and build only `@classplay/server`.
- Bind `HOST=0.0.0.0` and the platform-provided `PORT`. Use `pnpm --filter @classplay/server start`, which starts `dist/main.js`.
- Set the Render HTTP health check to `/api/health`. The route returns only `{status}`; launch verification must require both HTTP success and `status: "ok"` because a generic platform health check only checks the response status.
- Omit the region from the Blueprint so syncing preserves the existing service's region, which cannot be changed in place. Confirm its region in Render before claiming latency is optimized for Vietnam.
- Do not put `DATABASE_URL`, `AUTH_DATABASE_URL`, OAuth secrets, or Gemini keys into `render.yaml`, Docker build args, or image layers. Declare secret keys as dashboard-supplied values and populate them directly in Render.

### Neon and migration safety

- Production `DATABASE_URL` uses the least-privilege `classplay_app` role and a TLS PostgreSQL URL; `AUTH_DATABASE_URL` uses the separate `classplay_auth` role. Keep connection pooling compatible with the existing `pg` pool and request-scoped transactions.
- Production auth requires both `BETTER_AUTH_SECRET` (at least 32 characters) and `AUTH_DATABASE_URL`. Google sign-in requires the complete `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` pair; Gemini remains optional.
- Initialize roles/schema through the repository's existing database setup process before the API deploy. Do not use `--roles` or a DBA/superuser URL as the web service's runtime connection.
- Do not add `pnpm db:apply` as a web-service start command or automatically run it with `DATABASE_URL`: the runner applies an ordered set of SQL and optional role/seed operations, while the runtime role must not receive DDL privileges. SQL remains hand-reviewed and versioned. Phase 3 may automate a protected migration job with a separate credential and approval boundary.
- Use a separate Neon branch and isolated credentials for non-production. Never point previews at production data or place production credentials in a preview environment.

### Public URL and auth routing

- The end-user canonical origin is `https://chapyvoca.io.vn`, not the Render hostname. Configure `PUBLIC_URL` to the final public origin and `ALLOWED_ORIGINS` as an exact-origin allowlist. The Render hostname remains useful for health checks and direct operations; it is not the canonical website URL.
- During Phase 1, verify public health and database readiness without relying on browser OAuth. Phase 2 must add the Vercel same-origin `/api/*` rewrite and register the final Google OAuth callback as `https://chapyvoca.io.vn/api/auth/callback/google` before browser sign-in is declared ready.
- Set `TRUST_PROXY` only for the known reverse-proxy topology and verify forwarded headers when Vercel/Cloudflare are connected; do not broaden trusted origins to `*`.

## Reuse check

- Reuse the existing server `build`/`start` scripts, Zod environment validation, `pg` pool, `/api/health`, Neon-compatible PostgreSQL interface, and database migration runner. Keep the root Dockerfile and `.dockerignore` as legacy container artifacts; Render uses Native Node.
- Keep request transactions and data access on the current `api.*` functions and `report.*` views. No contract or runtime dependency changes are needed.
- The existing Google Cloud deployment guide and generated Hosting artifacts describe a superseded launch path; mark the guide as legacy in this phase. Do not run Firebase or Cloud Run deployment commands as part of this change.

## Interfaces

- **Render Blueprint (`render.yaml`):** declare the existing web service with Native Node, Node `24.22.1`, repository root, frozen pnpm workspace build/start commands, and `/api/health` as the HTTP health path. Omit region so the existing immutable setting is preserved. Environment definitions contain only non-secret values and names for dashboard-managed secrets; never literal credentials.
- **Native runtime:** Corepack honors the root `packageManager` pin, the build uses the frozen lockfile, and the existing package start script starts the built server. Render supplies `PORT`; the server binds to `0.0.0.0`.
- **Runtime environment contract:** non-secret values are `NODE_ENV=production`, `HOST=0.0.0.0`, `PUBLIC_URL=https://chapyvoca.io.vn`, `ALLOWED_ORIGINS=https://chapyvoca.io.vn`, and a proxy trust count validated against the actual production chain. Secret names are `DATABASE_URL`, `AUTH_DATABASE_URL`, `BETTER_AUTH_SECRET`, optional paired `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, and optional `GEMINI_API_KEY`.
- **Health response:** reuse `GET /api/health`; readiness verification requires HTTP 2xx with `status: "ok"`. The current contract deliberately exposes only `{status}`; it does not return a `db` field, host, credentials, SQL, or exception text.
- **Migration boundary:** production web process receives only app/auth runtime roles. A migration job is a separate future CI/CD interface and must receive its own restricted credential outside the web service environment.

## Files and standards

| File | Responsibility | Standards |
|---|---|---|
| `render.yaml` | Declarative Render web-service settings; no credential values | SEC-10, SEC-11 |
| `Dockerfile` | Legacy container image, not used by the existing Render Native Node service | CC-04, SEC-10, SEC-11 |
| `.dockerignore` | Exclude secrets/local files from the legacy container build context | SEC-10, SEC-11 |
| `07-deployment/20-render/RENDER.md` | Render setup, environment keys, Neon bootstrap/migration procedure, smoke checks and rollback | SEC-10, SEC-11, SEC-22, SQL-01..03 |
| `07-deployment/README.md` | Deployment provider index | CC-01 |
| `07-deployment/10-environments/ENVIRONMENTS.md` | Local/staging/production provider and data separation | SEC-11, SEC-22 |
| `07-deployment/60-google-cloud/GOOGLE-CLOUD.md` | Mark the former Google Cloud instructions as legacy and point to the active deployment guide | CC-01 |
| `09-docs/INDEX.md` | Generated documentation index | CC-01 |
| `openspec/changes/connect-neon-render/{proposal,design,tasks}.md` | Change record | CC-01 |

## Verification scenarios

1. Render configuration identifies the existing Native Node service, uses the locked build/start commands and `/api/health`, and contains no secret values.
2. The production image builds with the locked workspace and starts with only platform/runtime environment variables plus dashboard-managed secrets.
3. Missing required production auth/database settings cause startup to fail without printing their values.
4. `/api/health` reports database readiness through `status` without exposing connection details; deployment smoke checks reject `degraded` even if the HTTP response is 2xx.
5. No deployment command runs database roles, seeds, or migrations using the web service's runtime credential.
6. Deployment docs clearly distinguish the final public origin from `https://chapyvoca.onrender.com` and keep Google Cloud setup out of the active launch instructions.

## Provider references

- Render Blueprint fields: https://render.com/docs/blueprint-spec
- Render Node version pinning: https://render.com/docs/node-version
- Render pre-deploy and zero-downtime deployment behavior: https://render.com/docs/deploys
- Render HTTP health checks and readiness behavior: https://render.com/docs/health-checks
