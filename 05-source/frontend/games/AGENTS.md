# games — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Game plugins. Each game copies 05-source/frontend/games/_template via `pnpm new game <id>`.
May import: contracts, engine-kit, ui ONLY
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Never choose students/questions; never fetch/localStorage. destroy() = scope.dispose(). Must pass conformance.
Tests: pnpm test:conformance
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
