// @purpose Spec scoring: positive-only, rebound/assist accepted, totals derived and undone by appending.
// @standards rule 6, ALG-10, CC-13
import type { StudentId } from "@classplay/contracts";
import { describe, expect, it } from "vitest";
import { checkAward, createEventLog, createFixedClock, foldEvents, totalsFold } from "../src/index";
import { qid, sid, tid } from "./harness";

const s1 = sid("s1");
const s2 = sid("s2");
const q = qid("q1");
const teamOf = (s: StudentId) => (s === s1 ? tid("red") : s === s2 ? tid("blue") : undefined);

describe("Positive-only points", () => {
  it("Negative award is rejected", () => {
    expect(checkAward({ studentId: s1, questionId: q, verdict: "correct", points: -1, role: "primary" }, teamOf))
      .toEqual({ ok: false, error: "negative_points" });
  });

  it("rejects fractions, absurd values and awards with no team", () => {
    expect(checkAward({ studentId: s1, questionId: q, verdict: "correct", points: 1.5, role: "primary" }, teamOf)).toMatchObject({ ok: false });
    expect(checkAward({ studentId: s1, questionId: q, verdict: "correct", points: 5000, role: "primary" }, teamOf)).toMatchObject({ ok: false });
    expect(checkAward({ questionId: q, verdict: "correct", points: 5, role: "primary" }, teamOf)).toEqual({ ok: false, error: "no_team" });
  });

  it("Incorrect answer awards nothing and shows no penalty", () => {
    const r = checkAward({ studentId: s1, questionId: q, verdict: "incorrect", points: 0, role: "primary" }, teamOf);
    expect(r.ok && r.value.points).toBe(0);
  });
});

describe("Rebound and assist are rewarded", () => {
  it("Helper earns points after a miss", () => {
    const r = checkAward({ studentId: s2, questionId: q, verdict: "correct", points: 5, role: "rebound" }, teamOf);
    expect(r).toMatchObject({ ok: true, value: { teamId: "blue", studentId: "s2", role: "rebound", points: 5 } });
  });
});

describe("Totals are derived views", () => {
  it("Undo removes an award by appending", () => {
    const log = createEventLog({ deviceId: "dev", sessionId: "sess", clock: createFixedClock(0, 1) });
    const award = checkAward({ studentId: s1, questionId: q, verdict: "correct", points: 10, role: "primary" }, teamOf);
    if (!award.ok) throw new Error("setup");
    log.append("points.awarded", award.value);
    const second = log.append("points.awarded", award.value);
    expect(foldEvents(log.all(), totalsFold).teams.get(tid("red"))).toBe(20);
    log.append("override.applied", { target: { deviceId: second.deviceId, seq: second.seq }, reason: "teacher-undo" });
    expect(foldEvents(log.all(), totalsFold).teams.get(tid("red"))).toBe(10);
    expect(log.all().filter((e) => e.type === "points.awarded")).toHaveLength(2); // original stays in the log
  });
});
