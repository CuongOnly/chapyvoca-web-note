/**
 * @file 05-source/shared/domain/src/events/hlc.ts
 * @purpose Hybrid Logical Clock: tick on send, merge on receive, total order with (deviceId, seq) tie-break
 * @exports Hlc, MAX_COUNTER, tickHlc, mergeHlc, compareEvents
 * @reuses schemas (ClassEvent)
 * @standards ALG-09
 * @change openspec/changes/domain-core
 */
import type { ClassEvent } from "@classplay/schemas";

/** HLC stamp: physical milliseconds + logical counter. */
export interface Hlc {
  readonly wallMs: number;
  readonly counter: number;
}

/** Counter limit (matches hlcSchema); on overflow the logical clock borrows one millisecond. */
export const MAX_COUNTER = 65_535;

/** Next stamp after `wallMs` with `counter`, carrying into the millisecond when the counter would overflow. */
const bump = (wallMs: number, counter: number): Hlc => (counter > MAX_COUNTER ? { wallMs: wallMs + 1, counter: 0 } : { wallMs, counter });

/** Local event: advance to wall time, or bump the counter when the wall clock did not move (or went back). */
export function tickHlc(local: Hlc, wallMs: number): Hlc {
  return wallMs > local.wallMs ? { wallMs, counter: 0 } : bump(local.wallMs, local.counter + 1);
}

/** Receive: never go behind either stamp (causality survives skewed device clocks). */
export function mergeHlc(local: Hlc, remote: Hlc, wallMs: number): Hlc {
  const top = Math.max(local.wallMs, remote.wallMs, wallMs);
  if (top === local.wallMs && top === remote.wallMs) return bump(top, Math.max(local.counter, remote.counter) + 1);
  if (top === local.wallMs) return bump(top, local.counter + 1);
  if (top === remote.wallMs) return bump(top, remote.counter + 1);
  return { wallMs: top, counter: 0 };
}

/** Total order: HLC wall, HLC counter, deviceId, seq. */
export function compareEvents(a: ClassEvent, b: ClassEvent): number {
  return a.hlc.wallMs - b.hlc.wallMs || a.hlc.counter - b.hlc.counter || (a.deviceId < b.deviceId ? -1 : a.deviceId > b.deviceId ? 1 : 0) || a.seq - b.seq;
}
