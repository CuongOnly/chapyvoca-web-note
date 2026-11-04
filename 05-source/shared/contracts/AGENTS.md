# 05-source/shared/contracts — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Frozen types every game depends on.
May import: nothing
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Change = ADR + CONTRACT_VERSION bump. Types only, no runtime code.
Tests: -
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
