# 05-source/shared/testing — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Shared test kit: builders, fakes, game conformance suite, DB harness. Dev-only.
May import: everything (devDependency only)
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: Synthetic data only. New game/repo/module tests reuse these instead of writing their own fakes.
Tests: -
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
