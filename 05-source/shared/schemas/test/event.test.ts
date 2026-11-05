// @purpose Spec "Events are positive-only and well formed" + every EVENT-CATALOG type.
// @standards CC-13, TS-03, rule 6
import { describe, expect, it } from "vitest";
import { eventSchema, parseWith } from "../src/index";
import { envelope } from "./fixtures";

const valid: readonly (readonly [string, unknown])[] = [
  ["attendance.set", { studentId: "s1", present: true }],
  ["draw.made", { studentId: "s1", mode: "balanced", probabilityPpm: 125_000 }],
  ["question.shown", { questionId: "q1" }],
  ["answer.judged", { questionId: "q1", studentId: "s1", verdict: "correct" }],
  ["points.awarded", { teamId: "t1", studentId: "s1", points: 10, role: "answer" }],
  ["override.applied", { target: { deviceId: "dev-1", seq: 3 }, reason: "teacher-undo" }],
  ["pass.granted", { studentId: "s1" }],
  ["pass.used", { studentId: "s1" }],
  ["lifeline.used", { studentId: "s1" }],
  ["hand.raised", { studentId: "s1" }],
  ["game.started", { gameId: "magic-wheel" }],
  ["game.finished", { gameId: "magic-wheel", summary: { rounds: 5 } }],
];

describe("Events are positive-only and well formed", () => {
  it.each(valid)("%s parses", (type, payload) => {
    expect(parseWith(eventSchema, envelope(type, payload)).ok).toBe(true);
  });

  it("Negative points", () => {
    const r = parseWith(eventSchema, envelope("points.awarded", { teamId: "t1", points: -5, role: "answer" }));
    expect(r.ok).toBe(false);
  });

  it("rejects fractional points, unknown types and payload/type mismatch", () => {
    expect(parseWith(eventSchema, envelope("points.awarded", { teamId: "t1", points: 2.5, role: "answer" })).ok).toBe(false);
    expect(parseWith(eventSchema, envelope("score.reset", {})).ok).toBe(false);
    expect(parseWith(eventSchema, envelope("question.shown", { studentId: "s1" })).ok).toBe(false);
  });

  it("envelope needs deviceId, non-negative integer seq and an HLC", () => {
    const e = { deviceId: "dev-1", seq: 7, hlc: { wallMs: 1, counter: 0 }, sessionId: "s-1", type: "hand.raised", payload: { studentId: "s1" } };
    expect(parseWith(eventSchema, e).ok).toBe(true);
    expect(parseWith(eventSchema, { ...e, seq: -1 }).ok).toBe(false);
    expect(parseWith(eventSchema, { ...e, deviceId: "" }).ok).toBe(false);
    expect(parseWith(eventSchema, { ...e, hlc: { wallMs: 1, counter: 70_000 } }).ok).toBe(false);
  });
});
