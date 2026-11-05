/**
 * @file 05-source/frontend/engine-kit/src/fx/particle-pool.ts
 * @purpose Hạt pháo giấy trên canvas dạng struct-of-arrays (Float32Array): dung lượng cố định, hạt chết được tái dùng, 0 cấp phát mỗi khung
 * @exports ParticleCanvas, ParticlePool, createParticlePool, particleCap
 * @reuses contracts.Rng (không Math.random)
 * @standards ALG-12, rule 8 (tier low không có hạt; luôn có ✓ + chữ thay thế)
 * @change openspec/changes/engine-core
 */
import type { QualityTier, Rng } from "@classplay/contracts";

/** Phần canvas mà pool cần (dễ giả lập khi test). */
export type ParticleCanvas = Pick<CanvasRenderingContext2D, "fillStyle" | "globalAlpha" | "fillRect">;

/** Bể hạt. */
export interface ParticlePool {
  burst(x: number, y: number, n: number): void;
  step(dtMs: number): void;
  draw(ctx: ParticleCanvas): void;
  readonly alive: number;
}

const CAPS: ReadonlyMap<QualityTier, number> = new Map([["high", 400], ["medium", 160], ["low", 0]]);
const LIFE_MS = 1400;
const GRAVITY = 0.0009; // px/ms²
const SPEED = 0.45; // px/ms
const SIZE = 6;

/** Số hạt tối đa theo tier. */
export const particleCap = (tier: QualityTier): number => CAPS.get(tier) ?? 0;

/** Dữ liệu hạt dạng struct-of-arrays. */
interface Soa { readonly x: Float32Array; readonly y: Float32Array; readonly vx: Float32Array; readonly vy: Float32Array;
  readonly life: Float32Array; readonly color: Uint8Array; readonly floats: readonly Float32Array[] }

function makeSoa(capacity: number): Soa {
  const [x, y, vx, vy, life] = [0, 1, 2, 3, 4].map(() => new Float32Array(capacity));
  const f32 = (a: Float32Array | undefined): Float32Array => a ?? new Float32Array(capacity);
  const s = { x: f32(x), y: f32(y), vx: f32(vx), vy: f32(vy), life: f32(life), color: new Uint8Array(capacity) };
  return { ...s, floats: [s.x, s.y, s.vx, s.vy, s.life] };
}

/** Cập nhật mọi hạt sống; hạt hết hạn được hoán đổi với hạt cuối (không cấp phát). Trả về số hạt còn sống. */
function stepAll(s: Soa, alive: number, dt: number): number {
  let n = alive;
  for (let i = 0; i < n; ) {
    const left = (s.life.at(i) ?? 0) - dt;
    if (left <= 0) {
      n -= 1;
      for (const a of s.floats) a.copyWithin(i, n, n + 1);
      s.color.copyWithin(i, n, n + 1);
      continue;
    }
    s.life.fill(left, i, i + 1);
    s.vy.fill((s.vy.at(i) ?? 0) + GRAVITY * dt, i, i + 1);
    s.x.fill((s.x.at(i) ?? 0) + (s.vx.at(i) ?? 0) * dt, i, i + 1);
    s.y.fill((s.y.at(i) ?? 0) + (s.vy.at(i) ?? 0) * dt, i, i + 1);
    i += 1;
  }
  return n;
}

/** Tạo bể hạt `capacity` phần tử; màu chọn bằng Rng được tiêm. */
export function createParticlePool(capacity: number, rng: Rng, colors: readonly string[]): ParticlePool {
  const s = makeSoa(capacity);
  let alive = 0;
  const spawn = (i: number, px: number, py: number): void => {
    const angle = rng.next() * Math.PI * 2;
    const speed = SPEED * (0.4 + rng.next());
    s.x.fill(px, i, i + 1); s.y.fill(py, i, i + 1);
    s.vx.fill(Math.cos(angle) * speed, i, i + 1); s.vy.fill(Math.sin(angle) * speed - SPEED, i, i + 1);
    s.life.fill(LIFE_MS, i, i + 1); s.color.fill(colors.length ? rng.int(colors.length) : 0, i, i + 1);
  };
  return {
    burst(px, py, n) {
      for (let k = 0; k < n && alive < capacity; k += 1) { spawn(alive, px, py); alive += 1; }
    },
    step(dt) { alive = stepAll(s, alive, dt); },
    draw(ctx) {
      for (let i = 0; i < alive; i += 1) {
        ctx.globalAlpha = Math.min(1, ((s.life.at(i) ?? 0) / LIFE_MS) * 2);
        ctx.fillStyle = colors.at(s.color.at(i) ?? 0) ?? "#000";
        ctx.fillRect(s.x.at(i) ?? 0, s.y.at(i) ?? 0, SIZE, SIZE);
      }
      ctx.globalAlpha = 1;
    },
    get alive() { return alive; },
  };
}
