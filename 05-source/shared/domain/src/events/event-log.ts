/**
 * @file 05-source/shared/domain/src/events/event-log.ts
 * @purpose Append-only in-memory log: stamps deviceId/seq/HLC/sessionId, validates every event, de-duplicates deviceId:seq
 * @exports EventLog, EventLogOptions, createEventLog
 * @reuses schemas (eventSchema, parseWith, PayloadOf), hlc.ts
 * @standards ALG-09, rule 6 (schema rejects negative points even if a caller skips checkAward), TS-03
 * @change openspec/changes/domain-core
 */
import type { Clock } from "@classplay/contracts";
import { eventSchema, parseWith, type ClassEvent, type EventType, type PayloadOf } from "@classplay/schemas";
import { compareEvents, mergeHlc, tickHlc, type Hlc } from "./hlc";

/** Append-only class event log. */
export interface EventLog {
  /** Stamp and append a local event (throws only on programmer error: an invalid payload). */
  append<T extends EventType>(type: T, payload: PayloadOf<T>): ClassEvent;
  /** Add an event from another device (untrusted: validated first); false when invalid or deviceId:seq is already known. */
  ingest(event: unknown): boolean;
  /** Every event in HLC order. */
  all(): readonly ClassEvent[];
  /** Returns unsubscribe. */
  subscribe(listener: (event: ClassEvent) => void): () => void;
}

/** Identity of this device/session and its clock. */
export interface EventLogOptions {
  readonly deviceId: string;
  readonly sessionId: string;
  readonly clock: Clock;
}

const keyOf = (e: ClassEvent): string => `${e.deviceId}:${String(e.seq)}`;

/** New empty log for one device in one session. */
export function createEventLog(opts: EventLogOptions): EventLog {
  const events: ClassEvent[] = [];
  const keys = new Set<string>();
  const listeners = new Set<(e: ClassEvent) => void>();
  let hlc: Hlc = { wallMs: 0, counter: 0 };
  let seq = 0;
  const add = (e: ClassEvent): void => {
    keys.add(keyOf(e));
    const prev = events.at(-1);
    events.push(e);
    if (prev && compareEvents(prev, e) > 0) events.sort(compareEvents);
    for (const l of listeners) l(e);
  };
  return {
    append(type, payload) {
      hlc = tickHlc(hlc, opts.clock.now());
      const parsed = parseWith(eventSchema, { deviceId: opts.deviceId, seq, hlc, sessionId: opts.sessionId, type, payload });
      if (!parsed.ok) throw new Error(`invalid ${type} event: ${parsed.error.issues.map((i) => i.path).join(", ")}`);
      seq += 1;
      add(parsed.value);
      return parsed.value;
    },
    ingest(raw) {
      const parsed = parseWith(eventSchema, raw); // TS-03: remote events are untrusted (positive-only, HLC bounds)
      if (!parsed.ok || keys.has(keyOf(parsed.value))) return false;
      hlc = mergeHlc(hlc, parsed.value.hlc, opts.clock.now());
      add(parsed.value);
      return true;
    },
    all: () => [...events],
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
