// @purpose ALG-06: 10,000 simulated sessions; locks fairness thresholds so a change that skews selection fails CI.
// @standards ALG-05, ALG-06, CC-13
import { describe, expect, it } from "vitest";
import { createSelectionService } from "../src/index";
import { studentIds, world } from "./harness";

const SESSIONS = 10_000;
const DRAWS = 30;
const STUDENTS = 35;

/** Mean (max − min) calls per session for a mode. */
function meanSpread(mode: "uniform" | "balanced"): number {
  const ids = studentIds(STUDENTS);
  let spreadSum = 0;
  for (let s = 0; s < SESSIONS; s += 1) {
    const { rng, log } = world(s + 1);
    const svc = createSelectionService({ rng, log, present: () => ids, mode });
    const calls = new Map<string, number>();
    for (let i = 0; i < DRAWS; i += 1) {
      const id = svc.draw()[0]?.studentId ?? "";
      calls.set(id, (calls.get(id) ?? 0) + 1);
    }
    const counts = ids.map((id) => calls.get(id) ?? 0);
    spreadSum += Math.max(...counts) - Math.min(...counts);
  }
  return spreadSum / SESSIONS;
}

describe("Fair over a whole term", () => {
  it("Ten thousand simulated sessions", () => {
    const balanced = meanSpread("balanced");
    const uniform = meanSpread("uniform");
    // Locked 2026-11-04: balanced must stay clearly fairer than uniform and under an absolute ceiling.
    expect(balanced).toBeLessThan(2.05);
    expect(balanced).toBeLessThan(uniform - 0.5);
  }, 60_000);
});
