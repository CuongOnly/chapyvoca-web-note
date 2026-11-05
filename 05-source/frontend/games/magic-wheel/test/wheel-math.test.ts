/**
 * @file 05-source/frontend/games/magic-wheel/test/wheel-math.test.ts
 * @purpose Góc dừng luôn nằm trong ô đã quyết định (kể cả khi vượt đà); chọn ô hiển thị luôn chứa học sinh được chọn
 * @exports -
 * @reuses fast-check
 * @standards CC-13, TS-03 (dữ liệu giả), rule 1
 * @change openspec/changes/game-magic-wheel
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { landingRotation, pickSlices, settleOvershoot, sliceAngle, sliceAt } from "../src/logic/wheel-math";

const seqRng = (seed: number) => {
  let s = seed >>> 0 || 1;
  const next = (): number => { s = (s * 1_664_525 + 1_013_904_223) >>> 0; return s / 2 ** 32; };
  return { next, int: (n: number) => Math.floor(next() * n) };
};

describe("The wheel lands on the decided student", () => {
  it("landingRotation points inside slice i for every i < n, from any start", () => {
    fc.assert(fc.property(
      fc.integer({ min: 1, max: 12 }).chain((n) => fc.tuple(fc.constant(n), fc.integer({ min: 0, max: n - 1 }))),
      fc.double({ min: -1e5, max: 1e5, noNaN: true }), fc.integer({ min: 2, max: 8 }), fc.double({ min: 0, max: 0.999_999, noNaN: true }),
      ([n, i], from, turns, jitter) => {
        const to = landingRotation(from, i, n, { turns, jitter });
        expect(to).toBeGreaterThan(from + 360 * (turns - 1));
        expect(sliceAt(to, n)).toBe(i);
        expect(sliceAt(to + settleOvershoot(n), n)).toBe(i); // vượt đà vẫn trong ô
      },
    ));
  });

  it("sliceAt: rotation 0 shows slice 0 under the pointer; one slice clockwise shows the last slice", () => {
    expect(sliceAt(0, 6)).toBe(0);
    expect(sliceAt(sliceAngle(6) * 0.5, 6)).toBe(5);
    expect(sliceAt(-sliceAngle(6) * 1.5, 6)).toBe(1);
  });

  it("overshoot stays within 10% of a slice", () => {
    for (let n = 1; n <= 12; n += 1) expect(settleOvershoot(n)).toBeLessThanOrEqual(sliceAngle(n) * 0.1);
  });
});

describe("pickSlices", () => {
  it("small classes keep everyone, in order", () => {
    expect(pickSlices(["a", "b", "c"], 1, 12, seqRng(1))).toEqual({ slices: ["a", "b", "c"], index: 1 });
  });
  it("large classes show max slices that always include the chosen student once", () => {
    fc.assert(fc.property(fc.integer({ min: 13, max: 100 }), fc.nat(), fc.integer({ min: 1, max: 2 ** 31 }), (size, c, seed) => {
      const all = Array.from({ length: size }, (_, k) => `s${String(k)}`);
      const chosen = c % size;
      const r = pickSlices(all, chosen, 12, seqRng(seed));
      expect(r.slices).toHaveLength(12);
      expect(new Set(r.slices).size).toBe(12);
      expect(r.slices[r.index]).toBe(all[chosen]);
    }));
  });
});
