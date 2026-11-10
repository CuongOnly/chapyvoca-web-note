# Proposal

## Why

ChapyVoca needs a production deployment that serves the classroom and admin frontends globally, runs its Fastify API independently, keeps PostgreSQL managed, and supports safe previews and search indexing on `chapyvoca.io.vn`.

## What Changes

- Adopt Neon PostgreSQL, a Render Node web service for `@classplay/server`, Vercel for the classroom and admin site, and Cloudflare for DNS/CDN as the requested production architecture.
- Route browser API requests through the website origin to Render so auth cookies and browser requests remain same-origin; bypass edge caching for API responses and validate streaming/session behavior.
- Pin builds to the repository's pnpm version and Node 24 runtime; configure GitHub production and preview deployments with environment-specific settings.
- Keep credentials in provider secret stores. Use isolated Neon branches for non-production environments.
- Preserve hand-reviewed SQL migrations and the `api.*`/`report.*` access model. Evaluate a migration-only generator separately; do not introduce an application ORM or bypass database security rules.
- Keep SEO metadata, canonical URLs, robots rules, and sitemap aligned with `https://chapyvoca.io.vn`; Search Console setup is independent of Google Cloud hosting.

## Options

- **A (chosen):** Neon + Render + Vercel + Cloudflare, as explicitly requested. It separates data, API, and static delivery and enables provider previews. Cloudflare proxying in front of Vercel adds another edge hop and changes the client IP Vercel observes, so API caching, cookies, SSE, and origin behavior need explicit validation.
- **B:** Neon + Render + Vercel with Cloudflare DNS-only. This keeps Vercel as the only HTTP edge and simplifies client IP and caching behavior, while Cloudflare still manages DNS but does not proxy site traffic.
- **C:** Neon + Render for both API and static frontend. This reduces provider count and routing complexity but gives up Vercel's frontend deployment workflow and CDN integration.

Chosen A follows the user's requested stack. Cloudflare DNS/proxy mode and exact DNS records must be determined from the Vercel project and existing DNS zone; do not guess records or overwrite mail records.

## Delivery Phases

This is a large cross-provider change and will be implemented as three independently reviewable medium changes:

1. **Backend and database readiness:** Render service configuration, Node/pnpm build and start commands, health checks, environment-variable documentation, Neon production/preview branch policy, and safe reviewed SQL migration procedure.
2. **Frontend and SEO:** Vercel builds for classroom and admin, same-origin `/api/*` proxy to Render, production/preview environment setup, canonical metadata, sitemap and robots behavior.
3. **DNS, CI/CD, and launch:** Cloudflare DNS/proxy and cache rules, GitHub auto-deploy and preview flow, rollout/rollback checks, custom domain, Search Console verification and sitemap submission.

Each phase gets its own design, tests, implementation, verification, review, and ship step. No live deployment or DNS change is implied by this proposal; provider credentials and dashboard configuration remain external inputs.

## Capabilities

### New Capabilities

- `render-backend-deployment`: secure runtime and health configuration for the Fastify backend on Render.

### Modified Capabilities

None. Deployment topology and operational procedures change; product contracts and classroom behavior do not.

## Impact

Packages/systems: `05-source/backend/server`, `05-source/frontend/app-classroom`, the admin frontend package, `07-deployment/`, Neon, Render, Vercel, Cloudflare, and GitHub deployment settings. Any migration tooling dependency requires an ADR and review of generated SQL before it is adopted.

## Out of scope

Changing API contracts, replacing PostgreSQL security functions with ORM queries, promising a one-second load or zero downtime without measurements, changing mail DNS, or entering provider credentials into source control.
