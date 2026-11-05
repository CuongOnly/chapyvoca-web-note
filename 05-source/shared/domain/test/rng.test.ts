// @purpose Spec domain-core "Unbiased randomness": Lemire bounded int (χ²), xoshiro determinism, seed expansion.
// @standards ALG-02, ALG-03, CC-13
import { describe, expect, it } from "vitest";
import { boundedInt, createSeededRng, expandSeed } from "../src/index";

/** Pearson χ² statistic for observed counts against a uniform expectation. */
function chiSquare(counts: readonly number[]): number {
  const total = counts.reduce((a, b) => a + b, 0);
  const expected = total / counts.length;
  return counts.reduce((acc, c) => acc + (c - expected) ** 2 / expected, 0);
}

describe("Unbiased randomness", () => {
  it("No modulo bias", () => {
    const rng = createSeededRng(expandSeed(12_345));
    for (const n of [7, 41]) {
      const counts = new Array<number>(n).fill(0);
      for (let i = 0; i < n * 10_000; i += 1) {
        const v = rng.int(n);
        counts[v] = (counts[v] ?? 0) + 1;
      }
      // critical χ² at p = 0.001: df 6 → 22.46, df 40 → 73.40
      expect(chiSquare(counts)).toBeLessThan(n === 7 ? 22.46 : 73.4);
    }
  });

  it("Same seed, same sequence", () => {
    const a = createSeededRng(expandSeed(99));
    const b = createSeededRng(expandSeed(99));
    const seqA = Array.from({ length: 1000 }, () => a.nextU32());
    const seqB = Array.from({ length: 1000 }, () => b.nextU32());
    expect(seqA).toEqual(seqB);
    expect(new Set(seqA).size).toBeGreaterThan(990);
  });

  it("next() is in [0, 1) and int(n) in [0, n)", () => {
    const rng = createSeededRng(expandSeed(7));
    for (let i = 0; i < 10_000; i += 1) {
      const x = rng.next();
      expect(x >= 0 && x < 1).toBe(true);
      const k = rng.int(3);
      expect(k >= 0 && k < 3 && Number.isInteger(k)).toBe(true);
    }
  });

  it("boundedInt rejects invalid ranges", () => {
    const src = () => 0;
    expect(() => boundedInt(src, 0)).toThrow(RangeError);
    expect(() => boundedInt(src, 2 ** 32 + 1)).toThrow(RangeError);
    expect(() => boundedInt(src, 2.5)).toThrow(RangeError);
  });

  it("an all-zero xoshiro state is never produced", () => {
    expect(expandSeed(0).some((w) => w !== 0)).toBe(true);
  });
});
