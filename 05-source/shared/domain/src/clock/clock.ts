/**
 * @file 05-source/shared/domain/src/clock/clock.ts
 * @purpose Clock port helpers: a fixed/stepping clock for tests and replays (the host injects the real monotonic clock)
 * @exports createFixedClock
 * @reuses contracts.Clock
 * @standards CC-04 (no Date.now in domain), TS-08
 * @change openspec/changes/domain-core
 */
import type { Clock } from "@classplay/contracts";

/** Clock starting at `startMs` that advances by `stepMs` on every now() call. */
export function createFixedClock(startMs = 0, stepMs = 0): Clock {
  let t = startMs;
  return {
    now() {
      const current = t;
      t += stepMs;
      return current;
    },
  };
}
