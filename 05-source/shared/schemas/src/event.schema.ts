/**
 * @file 05-source/shared/schemas/src/event.schema.ts
 * @purpose Append-only event envelope (deviceId, seq, HLC, sessionId) + one payload shape per EVENT-CATALOG type
 * @exports hlcSchema, eventSchema, ClassEvent, EventType
 * @reuses ids.ts
 * @standards ALG-09 (HLC + deviceId:seq), rule 6 (positive-only points), TS-03, SEC-03
 * @change openspec/changes/schemas-v1
 */
import { z } from "zod";
import { idTextSchema, questionIdSchema, studentIdSchema, teamIdSchema } from "./ids";
import { cleanText } from "./text";

/** game.finished summary: ≤ 32 entries, id-shaped keys, values 0..1e6 (no negative "scores"). */
const summarySchema = z.record(idTextSchema, z.number().int().min(0).max(1_000_000))
  .refine((r) => Object.keys(r).length <= 32, "too many entries");

/** Hybrid logical clock stamp (ALG-09). */
export const hlcSchema = z.strictObject({
  wallMs: z.number().int().min(0),
  counter: z.number().int().min(0).max(65_535),
});

/** contracts.Verdict. */
const verdictSchema = z.enum(["correct", "partial", "incorrect", "skipped", "timeout"]);

const envelope = { deviceId: idTextSchema, seq: z.number().int().min(0), hlc: hlcSchema, sessionId: idTextSchema };
const student = z.strictObject({ studentId: studentIdSchema });

/** Envelope + `type` literal + strict payload. */
function event<T extends string, P extends z.ZodType>(type: T, payload: P) {
  return z.strictObject({ ...envelope, type: z.literal(type), payload });
}

/** Any class event; unknown types and mismatched payloads are rejected. */
export const eventSchema = z.discriminatedUnion("type", [
  event("attendance.set", z.strictObject({ studentId: studentIdSchema, present: z.boolean() })),
  event("draw.made", z.strictObject({
    studentId: studentIdSchema, mode: z.enum(["uniform", "cycle", "balanced"]), probabilityPpm: z.number().int().min(0).max(1_000_000),
  })),
  event("question.shown", z.strictObject({ questionId: questionIdSchema })),
  event("answer.judged", z.strictObject({ questionId: questionIdSchema, studentId: studentIdSchema, verdict: verdictSchema })),
  event("points.awarded", z.strictObject({
    questionId: questionIdSchema, teamId: teamIdSchema, studentId: studentIdSchema.exactOptional(),
    points: z.number().int().min(0).max(1000), // rule 6: positive-only
    role: z.enum(["primary", "assist", "rebound", "volunteer"]), // contracts AwardInput roles + F18 volunteer
    verdict: verdictSchema,
  })),
  event("override.applied", z.strictObject({
    target: z.strictObject({ deviceId: idTextSchema, seq: z.number().int().min(0) }), reason: cleanText(80),
  })),
  event("pass.granted", student),
  event("pass.used", student),
  event("lifeline.used", student),
  event("hand.raised", student),
  event("game.started", z.strictObject({ gameId: idTextSchema })),
  event("game.finished", z.strictObject({ gameId: idTextSchema, summary: summarySchema.exactOptional() })),
]);

/** A parsed class event. */
export type ClassEvent = z.output<typeof eventSchema>;
/** Event type names. */
export type EventType = ClassEvent["type"];
/** Payload shape of one event type. */
export type PayloadOf<T extends EventType> = Extract<ClassEvent, { readonly type: T }>["payload"];
