## Why
Selection, scoring, events and answer checking must be pure, deterministic and fair before any game uses them.

## What Changes
- Seeded RNG (ALG-03), unbiased ints (ALG-02), weighted pick (ALG-01), modes, heat, scoring policy, event log + replay, answer normalisation.

## Out of scope
Anything not listed above; see the phase file for later work.

## Impact
- Phase: F1 (02-backend / 03-frontend / 04-database phase folders).
- Standards: see each file's `@standards` header.
