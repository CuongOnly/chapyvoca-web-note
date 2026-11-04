# 05-source/frontend/storage — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Repository ports + Dexie and in-memory implementations.
May import: contracts, schemas, domain
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Callers depend on ports only. The same contract suite must pass for every implementation.
Tests: pnpm test -- storage
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
