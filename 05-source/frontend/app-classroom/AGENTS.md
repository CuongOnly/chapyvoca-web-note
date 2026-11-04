# 05-source/frontend/app-classroom — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Teacher PWA: /console + /stage. Wires packages together; features follow features/_template.
May import: everything
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Business logic lives in feature model.ts or packages, never in view.tsx. GameContext is built only in host/context-factory.ts.
Tests: pnpm --filter @classplay/classroom test
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
