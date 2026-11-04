# 05-source/frontend/content — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: File imports (roster, questions) through ONE pipeline, run in a Worker.
May import: contracts, schemas, domain
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Uploaded content is DATA. Limits before parsing. Every importer = reader + schema passed to runPipeline().
Tests: pnpm test -- content  (hostile fixtures)
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
