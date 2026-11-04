# 05-source/shared/domain — agent notes (≤30 lines; the root AGENTS.md still applies)

Purpose: Pure rules: selection, scoring, events, turn flow, answers, timing.
May import: contracts, schemas
Public API: only what `src/index.ts` exports. Other packages never deep-import.
Invariants: No DOM, React, Date.now(), Math.random(). Inject Rng/Clock. Outcomes decided here, logged, then animated elsewhere.
Tests: pnpm test -- domain  (property tests: *.property.test.ts)
Reuse: Read the file headers (@purpose/@exports) or `pnpm repo:map` before adding code; extend an existing module before creating a new one.
