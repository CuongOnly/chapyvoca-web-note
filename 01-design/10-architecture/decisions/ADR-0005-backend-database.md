# ADR-0005 — Backend and database: TypeScript on Node.js, PostgreSQL

Status: Accepted (owner decision) · Date: 2026-11-03 · Applies from: phase 3 (accounts, multi-device, reports). Phase 1 stays local-only (ADR-0001).

## Context
Accounts (S1, ADR-0004) and cross-device data need a server and an SQL database. The owner chose PostgreSQL over SQL Server.
Constraints: one developer plus AI agents; shared contracts/Zod schemas; per-school data isolation; data hosted in Vietnam if possible.

## Decision
| Layer | Choice | Notes |
|---|---|---|
| Language | **TypeScript** everywhere | `05-source/shared/contracts`, `05-source/shared/domain` (selection, positive-only scoring) run unchanged on the server to re-validate client events. |
| Runtime / HTTP | **Node.js 24 LTS + Fastify** | `@fastify/rate-limit`, `@fastify/cookie`, Zod-validated routes. New app: `05-source/backend/server`. |
| Auth | **Better Auth** (stable 1.x, not the 1.8 beta) | `twoFactor` plugin (TOTP + backup codes), cookie sessions, rate limiting. Password/PIN hashing overridden to **Argon2id**. Implements `openspec/specs/accounts`. |
| Database | **PostgreSQL 18** (latest 18.x minor) | Row-Level Security per `school_id`; append-only `events` table (no UPDATE/DELETE grants); derived views for totals. Move to 19 after 19.1. |
| Query / migrations | ~~Drizzle ORM ≥ 0.45.2 + drizzle-kit~~ → superseded by ADR-0008 (`pg` + hand-reviewed SQL) | SQL-like and typed. Versions < 0.45.2 have CVE-2026-39356 (SQL injection via identifiers) — pin and never pass user input to `sql.identifier()` / `.as()`. |
| Browser storage | **IndexedDB (Dexie)** unchanged | SQL in the browser (SQLite/PGlite WASM, ~1 MB) breaks the 250 KB shell budget. Local event log syncs to `events` in Postgres by `(deviceId, seq)`. |
| Document ingest (phase 2) | Separate **Python** worker (MinerU) | Takes a file, returns text; no access to accounts or the main DB. |
| Hosting | Postgres at a cloud provider in Vietnam | Reduces cross-border transfer duties under Law 91/2025 (confirm with legal review). |

Database rules (enforced in review and tests):
- The app connects as a non-owner role; RLS is `ENABLE` + `FORCE` on every tenant table; each request sets `app.school_id` inside its transaction.
- `events`: INSERT and SELECT only. Corrections are new `override.applied` events (openspec/specs/scoring).
- Migrations are reviewed SQL files committed to Git; no auto-push to production.
- Backups encrypted at rest by the provider; restore tested each term.

## Alternatives considered
- **SQL Server**: works (RLS in all editions, Better Auth support via Kysely), but Drizzle support is RC-only and Express is capped at 50 GB / ~1.4 GB buffer / 4 cores; paid per-core licences after the pilot.
- **Python (FastAPI) or Go backend**: fine technically, but duplicates contracts and domain rules in a second language.
- **Next.js full-stack**: server-first rendering does not fit the offline classroom app.
- **Kysely** instead of Drizzle: acceptable fallback if Drizzle blocks a need; keep queries portable.

## Consequences
+ One language, one schema source, server re-checks the same domain rules the client uses.
+ Tenant isolation is enforced by the database, not only by API code.
− Two storage engines (IndexedDB on device, Postgres on server) joined by the event-log sync; sync needs its own spec before phase 3.
− Better Auth and Drizzle move fast: pin versions, upgrade deliberately, watch advisories.
