// @purpose Spec engine-core "Quality adapts to the device": quickselect, p95 ring buffer, governor có trễ, probe.
// @standards ALG-13, CC-13
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createFrameSampler, createQualityGovernor, probeTier, quickselect } from "../src/index";

describe("quickselect", () => {
  it("equals sorting for any input", () => {
    fc.assert(fc.property(fc.array(fc.float({ noNaN: true, min: 0, max: 1000 }), { minLength: 1, maxLength: 200 }), fc.nat(), (xs, kk) => {
      const k = kk % xs.length;
      const a = Float32Array.from(xs);
      const expected = [...Float32Array.from(xs)].sort((x, y) => x - y)[k];
      expect(quickselect(a, a.length, k)).toBe(expected);
    }));
  });
});

describe("frame sampler", () => {
  it("p95 of the last 120 samples", () => {
    const s = createFrameSampler(120);
    for (let i = 0; i < 300; i += 1) s.push(i < 200 ? 100 : (i % 100) + 1); // 100 mẫu cuối: 1..100
    expect(s.count()).toBe(120);
    expect(s.p95()).toBeGreaterThanOrEqual(95);
  });
});

describe("Quality adapts to the device", () => {
  it("Slow smart board", () => {
    const g = createQualityGovernor("high");
    const seen: string[] = [];
    g.onChange((t) => seen.push(t));
    let now = 0;
    for (; now <= 2100; now += 30) g.sample(30, now);      // p95 30 ms > 22 ms trong > 2 s
    expect(g.tier).toBe("medium");
    for (const end = now + 5000; now < end; now += 10) g.sample(10, now);  // nhanh trở lại nhưng < 5 s
    expect(g.tier).toBe("medium");
    for (const end = now + 6000; now < end; now += 10) g.sample(10, now);  // ổn định đủ lâu
    expect(g.tier).toBe("high");
    expect(seen).toEqual(["medium", "high"]);
  });

  it("probe picks a tier from device hints", () => {
    expect(probeTier({ cores: 2, memoryGb: 2, width: 1280, dpr: 1 })).toBe("low");
    expect(probeTier({ cores: 4, memoryGb: 4, width: 1920, dpr: 1 })).toBe("medium");
    expect(probeTier({ cores: 8, memoryGb: 8, width: 1920, dpr: 2 })).toBe("high");
    expect(probeTier({ width: 1024, dpr: 1 })).toBe("medium");
  });
});
