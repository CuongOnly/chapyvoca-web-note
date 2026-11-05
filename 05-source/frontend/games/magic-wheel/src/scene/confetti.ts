/**
 * @file 05-source/frontend/games/magic-wheel/src/scene/confetti.ts
 * @purpose Pháo giấy trên canvas bằng bể hạt của engine-kit: chỉ chạy khi có hạt sống, tier low = tắt hẳn
 * @exports Confetti, createConfetti
 * @reuses engine-kit (createParticlePool, particleCap, Scope), contracts (Rng, QualityPort)
 * @standards PERFORMANCE §4 (không cấp phát mỗi khung, DPR ≤ 2), MOTION-MEDIA §7 (theo tier), rule 4
 * @change openspec/changes/game-magic-wheel
 */
import type { QualityPort, Rng } from "@classplay/contracts";
import { createParticlePool, particleCap, type Scope } from "@classplay/engine-kit";

/** Pháo giấy. */
export interface Confetti { burst(xRatio: number, yRatio: number): void }

const TOKENS = ["--color-primary", "--color-accent", "--color-decor", "--color-success", "--color-warn"] as const;
const FALLBACK = ["#a85a24", "#2b727b", "#d5983c", "#2f6b3a", "#8a5a00"];
const MAX_DPR = 2;
const BURST = 140;

/** Màu thật từ token của theme hiện tại. */
function colorsOf(el: HTMLElement): readonly string[] {
  const css = getComputedStyle(el);
  const list = TOKENS.map((t) => css.getPropertyValue(t).trim()).filter((c) => c !== "");
  return list.length > 0 ? list : FALLBACK;
}

/** Tạo pháo giấy trên `canvas`; vòng khung hình chỉ đăng ký khi đang có hạt. */
export function createConfetti(canvas: HTMLCanvasElement, scope: Scope, deps: { readonly rng: Rng; readonly quality: QualityPort }): Confetti {
  const g = canvas.getContext("2d");
  if (!g) return { burst: () => undefined };
  let pool: ReturnType<typeof createParticlePool> | null = null;
  let run: Scope | null = null; // scope con cho một đợt pháo: tự đóng khi hết hạt
  return {
    burst(xRatio, yRatio) {
      const cap = particleCap(deps.quality.tier);
      if (cap === 0) return;
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      canvas.setAttribute("width", String(Math.round(canvas.clientWidth * dpr)));
      canvas.setAttribute("height", String(Math.round(canvas.clientHeight * dpr)));
      pool ??= createParticlePool(cap, deps.rng, colorsOf(canvas));
      pool.burst(canvas.width * xRatio, canvas.height * yRatio, Math.min(cap, BURST));
      if (run && !run.disposed) return;
      const current = scope.child();
      run = current;
      current.frame((dt) => {
        if (!pool) return;
        pool.step(dt);
        g.clearRect(0, 0, canvas.width, canvas.height);
        pool.draw(g);
        if (pool.alive === 0) current.dispose();
      });
    },
  };
}
