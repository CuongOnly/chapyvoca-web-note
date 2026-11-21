// @purpose Spec engine-core "Quality adapts to the device": quickselect, p95 ring buffer, governor có trễ, probe.
// @standards ALG-13, CC-13
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createFrameSampler, createQualityGovernor, detectSoftwareGpu, probeTier, quickselect } from "../src/index";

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
    expect(probeTier({ cores: 16, memoryGb: 16, width: 2560, dpr: 2, softwareGpu: true })).toBe("low"); // vẽ bằng CPU → low dù máy mạnh
  });

  it("software rendering is detected from the WebGL renderer; no WebGL (Node) is not a downgrade", () => {
    expect(detectSoftwareGpu()).toBe(false);
    const gl = (renderer: string) => () => ({ RENDERER: 1, getExtension: (n: string) => (n === "WEBGL_debug_renderer_info" ? { UNMASKED_RENDERER_WEBGL: 2 } : null), getParameter: (p: number) => (p === 2 ? renderer : "WebKit WebGL") });
    expect(detectSoftwareGpu(gl("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)"))).toBe(true);
    expect(detectSoftwareGpu(gl("ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11)"))).toBe(true);
    expect(detectSoftwareGpu(gl("ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)"))).toBe(false);
    expect(detectSoftwareGpu(() => null)).toBe(true);
  });
});
