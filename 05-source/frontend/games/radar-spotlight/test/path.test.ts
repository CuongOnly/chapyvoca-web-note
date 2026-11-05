// @purpose Đường quét đèn pha: điểm cuối luôn là bạn đã quyết định, không dừng ở bạn đó sớm hơn, không đứng yên hai bước liền; thời gian mỗi bước tăng dần.
// @standards CC-13, TS-03, rule 1
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { hopDurations, sweepPath } from "../src/logic/path";

const seqRng = (seed: number) => {
  let s = seed >>> 0 || 1;
  const next = (): number => { s = (s * 1_664_525 + 1_013_904_223) >>> 0; return s / 2 ** 32; };
  return { next, int: (n: number) => Math.floor(next() * n) };
};

describe("The spotlight stops on the decided student", () => {
  it("last waypoint = chosen; chosen never earlier; no repeat in a row; all in range", () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 100 }).chain((n) => fc.tuple(fc.constant(n), fc.integer({ min: 0, max: n - 1 }))),
      fc.integer({ min: 1, max: 2 ** 31 }), fc.integer({ min: 0, max: 8 }), ([n, chosen], seed, hops) => {
        const path = sweepPath(n, chosen, seqRng(seed), hops);
        expect(path.at(-1)).toBe(chosen);
        expect(path.slice(0, -1)).not.toContain(chosen);
        expect(path.every((i) => Number.isInteger(i) && i >= 0 && i < n)).toBe(true);
        for (let k = 1; k < path.length; k += 1) expect(path[k]).not.toBe(path[k - 1]);
        if (n > 2) expect(path.length).toBe(hops + 1); // n = 2: chỉ có một bạn khác → nhảy tối đa 1 bước (không lặp liền, không dừng sớm ở bạn được chọn)
      }));
  });

  it("a class of one goes straight to the only card", () => {
    expect(sweepPath(1, 0, seqRng(3), 5)).toEqual([0]);
  });
});

describe("hopDurations", () => {
  it("strictly increasing, positive, sum to the total", () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 10 }), fc.double({ min: 1, max: 8, noNaN: true }), (n, total) => {
      const d = hopDurations(n, total);
      expect(d).toHaveLength(n);
      expect(d.every((x) => x > 0)).toBe(true);
      for (let k = 1; k < d.length; k += 1) expect(d[k] ?? 0).toBeGreaterThan(d[k - 1] ?? 0);
      expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(total, 6);
    }));
  });
});
