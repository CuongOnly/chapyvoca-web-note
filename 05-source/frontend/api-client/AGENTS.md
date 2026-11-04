# 05-source/frontend/api-client — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Browser → server client and event outbox.
May import: contracts, schemas, storage (ports)
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: One file per API action: `src/endpoints/<feature>/<action>.api.ts` calls `http/request` with the shared `*.contract.ts`; nothing else in that file. Shared plumbing only in `src/http/` (request, retry, result, error-map). Never hand-write URLs.
Tests: pnpm test -- api-client
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
