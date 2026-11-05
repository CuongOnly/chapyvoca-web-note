## Why
Selection, scoring and the event log must be pure, deterministic and fair before any game or screen uses them
("decide first, animate after", positive-only scoring, totals derived from events).

## What Changes
- RNG: SplitMix32 seed expansion, xoshiro128** `Rng`, Lemire unbiased `int(n)` (ALG-02/03). Fixed-point weights ×10⁶ (ALG-01).
- Selection: one weighted pick (prefix sums + binary search), modes uniform / cycle (Fisher–Yates bag, ALG-04) / balanced (GAME-DESIGN-RULES §4, ALG-05),
  heat chips, `createSelectionService` that decides, appends exactly one `draw.made`, then returns (spec student-selection).
- Events: HLC tick/merge/compare (ALG-09), in-memory append-only log stamping deviceId/seq/hlc/sessionId and de-duplicating `deviceId:seq`,
  incremental fold that honours `override.applied` (ALG-10).
- Scoring: award policy (positive-only, roles primary/assist/rebound + volunteer, Result not throw), team/student totals as a derived view.
- Fix: `schemas` event payloads aligned with contracts (`points.awarded` roles/verdict/questionId; `answer.judged` verdicts).

## Options
1. **Pure functions + small factories with injected Rng/Clock (chosen)** — testable with fast-check, no DOM/Date/Math.random (lint-enforced).
2. Classes with internal state — harder to replay and property-test.
3. Server-side decisions — rejected in GAME-DESIGN-RULES §1 (phase 1 is offline).

## Out of scope
- Answer normalisation / fuzzy match / question search / think-time → change `domain-answers` (F3, with content-import).
- Turn machine (XState) → `turn-flow`. Snapshots every 500 events → `storage-local` (persistence concern).

## Impact
- Packages: domain (+ schemas event alignment). Size: M (one package + a schema fix). Standards: ALG-01…06, 09, 10; rule 1, rule 6.
