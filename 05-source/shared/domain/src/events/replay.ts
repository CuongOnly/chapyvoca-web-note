/**
 * @file 05-source/shared/domain/src/events/replay.ts
 * @purpose Fold events (HLC order) into a derived view, skipping events cancelled by override.applied
 * @exports Fold, foldEvents
 * @reuses schemas (ClassEvent), hlc.ts
 * @standards ALG-10, spec scoring (totals are derived views)
 * @change openspec/changes/domain-core
 */
import type { ClassEvent } from "@classplay/schemas";
import { compareEvents } from "./hlc";

/** A reducer over events. */
export interface Fold<S> {
  readonly initial: S;
  step(state: S, event: ClassEvent): S;
}

/** Keys (deviceId:seq) cancelled by any override.applied. */
function cancelled(events: readonly ClassEvent[]): ReadonlySet<string> {
  const out = new Set<string>();
  for (const e of events) if (e.type === "override.applied") out.add(`${e.payload.target.deviceId}:${String(e.payload.target.seq)}`);
  return out;
}

/** Fold all non-cancelled events in HLC order. */
export function foldEvents<S>(events: readonly ClassEvent[], fold: Fold<S>): S {
  const skip = cancelled(events);
  let state = fold.initial;
  for (const e of [...events].sort(compareEvents)) {
    if (!skip.has(`${e.deviceId}:${String(e.seq)}`)) state = fold.step(state, e);
  }
  return state;
}
