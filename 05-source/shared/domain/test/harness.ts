// @purpose Test harness for selection/scoring/events: branded ids via schemas, seeded rng, fixed clock, event log (synthetic ids only).
// @standards CC-13, TS-03, TS-04
import type { QuestionId, StudentId, TeamId } from "@classplay/contracts";
import { questionIdSchema, studentIdSchema, teamIdSchema } from "@classplay/schemas";
import { createEventLog, createFixedClock, createSeededRng, expandSeed, type EventLog } from "../src/index";

/** Branded StudentId from a synthetic string. */
export const sid = (s: string): StudentId => studentIdSchema.parse(s);
/** Branded TeamId. */
export const tid = (s: string): TeamId => teamIdSchema.parse(s);
/** Branded QuestionId. */
export const qid = (s: string): QuestionId => questionIdSchema.parse(s);

/** Synthetic student ids s0..s(n-1). */
export function studentIds(n: number): readonly StudentId[] {
  return Array.from({ length: n }, (_, i) => sid(`s${String(i)}`));
}

/** Fresh deterministic world: seeded rng + event log on a fixed clock. */
export function world(seed = 1): { readonly rng: ReturnType<typeof createSeededRng>; readonly log: EventLog } {
  return {
    rng: createSeededRng(expandSeed(seed)),
    log: createEventLog({ deviceId: "dev-test", sessionId: "sess-test", clock: createFixedClock(1_700_000_000_000, 10) }),
  };
}
