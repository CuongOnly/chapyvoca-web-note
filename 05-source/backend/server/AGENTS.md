# 05-source/backend/server — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Fastify API. Data access only via modules/*/*/db.ts + core/db → PostgreSQL api.* / report.* (ADR-0006).
May import: contracts, schemas
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: `src/modules/<feature>/<action>/`: route.ts (HTTP via core/http/route-from-contract) → service.ts (use-case) → db.ts (exactly ONE api.* or report.* call via core/db). Shared plumbing only in `src/core/`. Every request inside withRequest(school,user). Auth via Better Auth only.
Tests: pnpm test:server · pnpm test:db
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
