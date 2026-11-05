// @purpose Máy trạng thái lượt gọi tên: đủ nhánh, mọi chờ đợi có hết giờ (UX-02), chỉ cộng điểm (rule 6), không bao giờ kẹt.
// @standards CC-13, TS-03, UX-01, UX-02, rule 6
import fc from "fast-check";
import { createActor, SimulatedClock } from "xstate";
import { describe, expect, it } from "vitest";
import type { StudentId, TeamId } from "@classplay/contracts";
import { judgementOf, POINTS, turnMachine, type Judgement, type TurnEvent } from "../src/index";

const sid = (s: string): StudentId => s as StudentId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const tid = (s: string): TeamId => s as TeamId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake

/** Actor với đồng hồ giả + danh sách chấm điểm đã ghi. */
function start(revealMs = 6000, judgeMs = 10_000) {
  const clock = new SimulatedClock();
  const judged: Judgement[] = [];
  const actor = createActor(turnMachine.provide({ actions: { judged: (_, j: Judgement | null) => { if (j) judged.push(j); } } }), { input: { revealMs, judgeMs }, clock });
  actor.start();
  return { actor, clock, judged, state: () => actor.getSnapshot().value };
}
const drawn = (n: number): TurnEvent => ({ type: "DRAWN", drawId: `d${String(n)}`, studentId: sid(`s${String(n)}`), teamId: tid("t1") });

describe("Lesson never blocks on the teacher", () => {
  it("reveal times out into judging, judging times out into participated", () => {
    const t = start();
    t.actor.send(drawn(1));
    expect(t.state()).toBe("revealing");
    t.clock.increment(6000);
    expect(t.state()).toBe("judging");
    t.clock.increment(9999);
    expect(t.judged).toEqual([]);
    t.clock.increment(1);
    expect(t.state()).toBe("idle");
    expect(t.judged).toEqual([{ drawId: "d1", studentId: "s1", teamId: "t1", verdict: "timeout", points: POINTS.participated }]);
  });

  it("REVEALED skips the reveal wait; revealMs 0 goes straight to judging", () => {
    const t = start();
    t.actor.send(drawn(1));
    t.actor.send({ type: "REVEALED" });
    expect(t.state()).toBe("judging");
    const z = start(0);
    z.actor.send(drawn(2));
    z.clock.increment(0);
    expect(z.state()).toBe("judging");
  });
});

describe("Judge with the presenter remote", () => {
  it("CORRECT awards the correct points; PARTICIPATED the participation points", () => {
    const t = start(0);
    t.actor.send(drawn(1));
    t.clock.increment(0);
    t.actor.send({ type: "CORRECT" });
    t.actor.send(drawn(2));
    t.clock.increment(0);
    t.actor.send({ type: "PARTICIPATED" });
    expect(t.judged.map((j) => [j.verdict, j.points])).toEqual([["correct", POINTS.correct], ["partial", POINTS.participated]]);
    expect(t.state()).toBe("idle");
  });

  it("judging keys before the reveal are ignored; SKIP gives no points", () => {
    const t = start();
    t.actor.send(drawn(1));
    t.actor.send({ type: "CORRECT" });
    expect(t.judged).toEqual([]);
    t.actor.send({ type: "SKIP" });
    expect(t.state()).toBe("idle");
    t.clock.increment(60_000);
    expect(t.judged).toEqual([]);
  });
});

describe("Scoring is positive-only and logged", () => {
  it("a new draw while judging closes the previous turn as participated", () => {
    const t = start(0);
    t.actor.send(drawn(1));
    t.clock.increment(0);
    t.actor.send(drawn(2));
    expect(t.judged).toEqual([{ drawId: "d1", studentId: "s1", teamId: "t1", verdict: "partial", points: POINTS.participated }]);
    expect(t.state()).toBe("revealing");
  });

  it("any event sequence: points ≥ 0, never stuck after the timeouts", () => {
    const ev = fc.constantFrom<TurnEvent>(drawn(1), drawn(2), { type: "REVEALED" }, { type: "CORRECT" }, { type: "PARTICIPATED" }, { type: "SKIP" });
    fc.assert(fc.property(fc.array(fc.tuple(ev, fc.integer({ min: 0, max: 12_000 })), { maxLength: 30 }), (steps) => {
      const t = start();
      for (const [e, ms] of steps) { t.actor.send(e); t.clock.increment(ms); }
      t.clock.increment(6001); // hết giờ reveal (timer judge được tạo lúc này)
      t.clock.increment(10_001); // hết giờ chấm
      expect(t.state()).toBe("idle");
      expect(t.judged.every((j) => j.points >= 0)).toBe(true);
    }));
  });

  it("judgementOf maps choices to verdicts without a team when the student has none", () => {
    expect(judgementOf({ drawId: "d", studentId: sid("s") }, "timeout")).toEqual({ drawId: "d", studentId: "s", verdict: "timeout", points: POINTS.participated });
  });
});
