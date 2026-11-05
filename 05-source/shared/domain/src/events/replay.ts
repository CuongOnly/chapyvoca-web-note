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

const keyOf = (deviceId: string, seq: number): string => `${deviceId}:${String(seq)}`;

/**
 * Keys cancelled by effective overrides. Overrides are applied newest first: an override that is itself
 * cancelled (undo of an undo) has no effect, so the original event comes back; self-targets are ignored.
 */
function cancelled(events: readonly ClassEvent[]): ReadonlySet<string> {
  const out = new Set<string>();
  const isOverride = (e: ClassEvent): e is Extract<ClassEvent, { readonly type: "override.applied" }> => e.type === "override.applied";
  const overrides = events.filter(isOverride).sort(compareEvents).reverse();
  for (const o of overrides) {
    const self = keyOf(o.deviceId, o.seq);
    const target = keyOf(o.payload.target.deviceId, o.payload.target.seq);
    if (!out.has(self) && target !== self) out.add(target);
  }
  return out;
}

/** Fold all non-cancelled events in HLC order. */
export function foldEvents<S>(events: readonly ClassEvent[], fold: Fold<S>): S {
  const skip = cancelled(events);
  let state = fold.initial;
  for (const e of [...events].sort(compareEvents)) {
    if (!skip.has(keyOf(e.deviceId, e.seq))) state = fold.step(state, e);
  }
  return state;
}
