// @purpose ALG-06: 10,000 simulated sessions; locks fairness thresholds so a change that skews selection fails CI.
// @standards ALG-05, ALG-06, CC-13
import { describe, expect, it } from "vitest";
import { createSelectionService } from "../src/index";
import { studentIds, world } from "./harness";

const SESSIONS = 10_000;
const DRAWS = 30;
const STUDENTS = 35;

/** Mean and worst (max − min) calls per session for a mode. */
function spread(mode: "uniform" | "balanced"): { readonly mean: number; readonly worst: number } {
  const ids = studentIds(STUDENTS);
  let spreadSum = 0;
  let worst = 0;
  for (let s = 0; s < SESSIONS; s += 1) {
    const { rng, log } = world(s + 1);
    const svc = createSelectionService({ rng, log, present: () => ids, mode });
    const calls = new Map<string, number>();
    for (let i = 0; i < DRAWS; i += 1) {
      const id = svc.draw()[0]?.studentId ?? "";
      calls.set(id, (calls.get(id) ?? 0) + 1);
    }
    const counts = ids.map((id) => calls.get(id) ?? 0);
    const sp = Math.max(...counts) - Math.min(...counts);
    spreadSum += sp;
    worst = Math.max(worst, sp);
  }
  return { mean: spreadSum / SESSIONS, worst };
}

describe("Fair over a whole term", () => {
  it("Ten thousand simulated sessions", () => {
    const balanced = spread("balanced");
    const uniform = spread("uniform");
    // Locked 2026-11-04 from measurement (10k × 30 draws × 35 students): balanced mean 2.397 / worst 5, uniform mean 3.271 / worst 8.
    expect(balanced.mean).toBeLessThan(2.5);
    expect(balanced.worst).toBeLessThanOrEqual(6);
    expect(balanced.mean).toBeLessThan(uniform.mean - 0.5);
  }, 60_000);
});
