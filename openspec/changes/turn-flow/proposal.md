## Why
The wheel picks a student, but the lesson has no "turn" yet: the teacher cannot judge, teams have no points, and the presenter remote only spins. One state machine must make Console buttons, the clicker and games agree on what happens next (ARCHITECTURE §5, UX-01..03).

## Options
1. **XState v5 machine in domain + host lesson-run feature (chosen).** Pure, timer via actor clock (testable with SimulatedClock); host provides the `judged` action that logs events.
2. Hand-written reducer + setTimeout in the app: smaller, but timers/branches untested in domain and duplicated per game.
3. Let each game own judging: breaks "host owns scoring" (ARCHITECTURE §6) and the frozen contract.

## What Changes
- Turn machine idle → revealing → judging → idle with defaults and timeouts (no input → participated), positive-only points policy (+10 correct, +2 participated).
- Lesson-run feature: judge bar + team scoreboard on the presentation stage, clicker keys (Next = correct, Back = participated) swallowed only while judging, incremental team totals, events persisted to IndexedDB.
- Host wraps `selection.draw` to start a turn (contracts unchanged).

## Out of scope
Questions per turn (content-import/question-bank), rebound/steal branches, post-lesson recap.

## Impact
domain (new dependency xstate 5.33.3), app-classroom. Standards: rule 1, 6, UX-01..03, UX-06, ALG incremental folds.
