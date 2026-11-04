# 05-source/frontend/ui — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Design tokens, themes, framework-free stage components, thin React wrappers.
May import: contracts, engine-kit
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Stage components are plain DOM factories (usable in games); React only in ui/react. Never colour-only meaning.
Tests: pnpm test -- ui
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
