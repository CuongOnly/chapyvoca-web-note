# 05-source/frontend/engine-kit — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Browser runtime helpers: scope (cleanup), audio, quality, motion, fx, assets, stage bridge, i18n.
May import: contracts, schemas
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Anything a game allocates goes through a Scope. One AudioContext (AudioManager). Respect reduced-motion and tier.
Tests: pnpm test -- engine-kit
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
