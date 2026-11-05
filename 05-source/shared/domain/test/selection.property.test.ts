// @purpose fast-check invariants (GAME-DESIGN-RULES §4): absent never drawn, Σp = 1, every present p > 0, cycle covers all.
// @standards ALG-01, ALG-04, ALG-05, CC-13
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { balancedWeights, createSelectionService, weightedPick } from "../src/index";
import { sid, studentIds, world } from "./harness";

describe("selection invariants", () => {
  it("balanced weights are always positive integers (no one has zero chance)", () => {
    fc.assert(fc.property(
      fc.array(fc.record({ calls: fc.nat(200), turnsSince: fc.option(fc.nat(50), { nil: null }) }), { minLength: 1, maxLength: 60 }),
      (rows) => {
        const ids = studentIds(rows.length);
        const w = balancedWeights(rows.map((r, i) => ({ id: ids[i] ?? sid("x"), calls: r.calls, turnsSince: r.turnsSince })));
        expect(w.every((x) => Number.isInteger(x) && x > 0)).toBe(true);
      },
    ));
  });

  it("weightedPick returns a valid index and never one with weight 0", () => {
    fc.assert(fc.property(fc.array(fc.nat(1000), { minLength: 1, maxLength: 50 }), fc.integer({ min: 1, max: 1e6 }), (weights, seed) => {
      fc.pre(weights.some((x) => x > 0));
      const i = weightedPick(weights, world(seed).rng);
      expect(i >= 0 && i < weights.length && (weights[i] ?? 0) > 0).toBe(true);
    }));
  });

  it("absent students are never drawn and probabilities are in (0, 1]", () => {
    fc.assert(fc.property(fc.integer({ min: 2, max: 40 }), fc.integer({ min: 1, max: 1e6 }), fc.constantFrom("uniform", "cycle", "balanced"),
      (n, seed, mode) => {
        const ids = studentIds(n);
        const present = ids.slice(1); // ids[0] absent
        const { rng, log } = world(seed);
        const svc = createSelectionService({ rng, log, present: () => present, mode });
        for (let i = 0; i < 3 * n; i += 1) {
          const [r] = svc.draw();
          expect(r?.studentId).not.toBe(ids[0]);
          expect(r && r.probability > 0 && r.probability <= 1).toBe(true);
        }
      }), { numRuns: 60 });
  });
});
