// @purpose Particle pool: dung lượng cố định, hạt hết hạn được tái dùng, giới hạn theo tier, không dùng Math.random.
// @standards ALG-12, CC-13
import { describe, expect, it } from "vitest";
import { createParticlePool, particleCap } from "../src/index";

/** Rng giả, xác định. */
const rng = { next: () => 0.5, int: (n: number) => Math.floor(n / 2) };

describe("particle pool", () => {
  it("never exceeds capacity and recycles dead particles", () => {
    const pool = createParticlePool(50, rng, ["#f00"]);
    pool.burst(10, 10, 80);
    expect(pool.alive).toBe(50);
    for (let i = 0; i < 200; i += 1) pool.step(16);
    expect(pool.alive).toBe(0);
    pool.burst(0, 0, 10);
    expect(pool.alive).toBe(10);
  });

  it("caps by tier (low shows no particles)", () => {
    expect(particleCap("high")).toBeGreaterThan(particleCap("medium"));
    expect(particleCap("low")).toBe(0);
  });

  it("draw only touches canvas for live particles", () => {
    const pool = createParticlePool(10, rng, ["#0f0", "#00f"]);
    let rects = 0;
    const ctx = { fillStyle: "", globalAlpha: 1, fillRect: () => { rects += 1; } } as unknown as CanvasRenderingContext2D;
    pool.draw(ctx);
    expect(rects).toBe(0);
    pool.burst(5, 5, 3);
    pool.draw(ctx);
    expect(rects).toBe(3);
  });
});
