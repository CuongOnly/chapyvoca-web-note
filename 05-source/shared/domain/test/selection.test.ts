// @purpose Spec student-selection scenarios (present only, exclude, decide-first + one draw.made, modes, determinism).
// @standards ALG-01, ALG-04, ALG-05, rule 1, CC-13
import { describe, expect, it } from "vitest";
import { balancedWeights, createSelectionService, SCALE, uniformWeights } from "../src/index";
import { sid, studentIds, world } from "./harness";

const all = studentIds(5);
const [a, b, c, d, absent] = [sid("s0"), sid("s1"), sid("s2"), sid("s3"), sid("s4")];

describe("Only present students are drawn", () => {
  it("Absent student is never selected", () => {
    const { rng, log } = world(3);
    const present = all.filter((s) => s !== absent);
    const svc = createSelectionService({ rng, log, present: () => present });
    for (let i = 0; i < 10_000; i += 1) expect(svc.draw()[0]?.studentId).not.toBe(absent);
  });

  it("Excluded student is skipped", () => {
    const { rng, log } = world(4);
    const svc = createSelectionService({ rng, log, present: () => [a, b] });
    for (let i = 0; i < 200; i += 1) expect(svc.draw({ exclude: [a] })[0]?.studentId).toBe(b);
  });
});

describe("Decide first, animate after", () => {
  it("Event logged before the renderer receives the result", () => {
    const { rng, log } = world(5);
    const svc = createSelectionService({ rng, log, present: () => all });
    const [result] = svc.draw();
    const events = log.all().filter((e) => e.type === "draw.made");
    expect(events).toHaveLength(1);
    const ev = events[0];
    expect(ev?.type === "draw.made" && ev.payload.studentId).toBe(result?.studentId);
    expect(Object.isFrozen(result)).toBe(true);
  });

  it("count > 1 returns distinct students, one event each", () => {
    const { rng, log } = world(6);
    const svc = createSelectionService({ rng, log, present: () => all });
    const results = svc.draw({ count: 3 });
    expect(new Set(results.map((r) => r.studentId)).size).toBe(3);
    expect(log.all().filter((e) => e.type === "draw.made")).toHaveLength(3);
  });
});

describe("Selection modes", () => {
  it("Uniform probabilities sum to one", () => {
    const w = uniformWeights(7);
    const total = w.reduce((x, y) => x + y, 0);
    for (const wi of w) expect(Math.abs(wi / total - 1 / 7)).toBeLessThan(1e-9);
    const { rng, log } = world(7);
    const svc = createSelectionService({ rng, log, present: () => studentIds(7) });
    expect(svc.draw()[0]?.probability).toBeCloseTo(1 / 7, 9);
  });

  it("Cycle calls everyone once per round", () => {
    const { rng, log } = world(8);
    const svc = createSelectionService({ rng, log, present: () => all, mode: "cycle" });
    const round1 = Array.from({ length: 5 }, () => svc.draw()[0]?.studentId);
    const round2 = Array.from({ length: 5 }, () => svc.draw()[0]?.studentId);
    expect(new Set(round1).size).toBe(5);
    expect(new Set(round2).size).toBe(5);
    expect(round2[0]).not.toBe(round1[4]);
  });

  it("cycle still calls someone when everyone left in the bag is excluded", () => {
    const { rng, log } = world(11);
    const svc = createSelectionService({ rng, log, present: () => [a, b, c], mode: "cycle" });
    const first = svc.draw()[0]?.studentId;
    const second = svc.draw()[0]?.studentId;
    const left = [a, b, c].filter((s) => s !== first && s !== second);
    const r = svc.draw({ exclude: left });
    expect(r).toHaveLength(1);
    expect(left).not.toContain(r[0]?.studentId);
  });

  it("Balanced cool-down keeps a small chance", () => {
    const weights = balancedWeights([
      { id: a, calls: 1, turnsSince: 1 },   // drawn in the previous turn
      { id: b, calls: 1, turnsSince: 9 },
      { id: c, calls: 0, turnsSince: null },
    ]);
    // A: max(0.1, 1/(1+1)) · 0.05 = 0.025 → 25 000 ppm; B: 0.5 → 500 000; C: 1 → 1 000 000
    expect(weights).toEqual([25_000, 500_000, SCALE]);
    expect(weights[0]).toBeGreaterThan(0);
  });
});

describe("Deterministic under a seed", () => {
  it("Replay from event log", () => {
    const run = (): readonly unknown[] => {
      const { rng, log } = world(42);
      const svc = createSelectionService({ rng, log, present: () => all, mode: "balanced" });
      for (let i = 0; i < 50; i += 1) svc.draw();
      return log.all().map((e) => e.payload);
    };
    expect(run()).toEqual(run());
  });

  it("heat marks the just-called student recent", () => {
    const { rng, log } = world(9);
    const svc = createSelectionService({ rng, log, present: () => [a, b, c, d], mode: "balanced" });
    const first = svc.draw()[0]?.studentId;
    expect(first && svc.heat().get(first)).toBe("recent");
  });
});
