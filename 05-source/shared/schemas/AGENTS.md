# 05-source/shared/schemas — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Zod schemas shared by importer, client and server (one shape, three users).
May import: contracts
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Every external input (file, HTTP body, DB row) is parsed here before use. No business rules.
Tests: pnpm test -- schemas
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
