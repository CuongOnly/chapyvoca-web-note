/**
 * @file 05-source/frontend/engine-kit/src/fx/confetti.ts
 * @purpose Pháo giấy trên canvas bằng bể hạt của engine-kit: chỉ chạy khi có hạt sống, tier low = tắt hẳn
 * @exports Confetti, createConfetti
 * @reuses fx/particle-pool, scope, contracts (Rng, QualityPort) — dùng chung cho mọi game (magic-wheel, radar-spotlight)
 * @standards PERFORMANCE §4 (không cấp phát mỗi khung, DPR ≤ 2), MOTION-MEDIA §7 (theo tier), rule 4
 * @change openspec/changes/game-radar-spotlight
 */
import type { QualityPort, Rng } from "@classplay/contracts";
import type { Scope } from "../scope/scope";
import { createParticlePool, particleCap } from "./particle-pool";

/** Pháo giấy. */
export interface Confetti { burst(xRatio: number, yRatio: number): void; setPaused(paused: boolean): void }

const TOKENS = ["--color-primary", "--color-accent", "--color-decor", "--color-success", "--color-warn"] as const;
const FALLBACK = ["#a85a24", "#2b727b", "#d5983c", "#2f6b3a", "#8a5a00"];
const MAX_DPR = 2;
/** Độ phân giải nội bộ tối đa theo tier (PERFORMANCE §5). */
const MAX_WIDTH = new Map<string, number>([["high", 1920], ["medium", 1280]]);
const DEFAULT_WIDTH = 1280;
const BURST = 140;

/** Màu thật từ token của theme hiện tại. */
function colorsOf(el: HTMLElement): readonly string[] {
  const css = getComputedStyle(el);
  const list = TOKENS.map((t) => css.getPropertyValue(t).trim()).filter((c) => c !== "");
  return list.length > 0 ? list : FALLBACK;
}

/** Đặt kích thước bộ đệm canvas theo DPR (≤ 2) và trần độ rộng; chỉ đặt lại khi đổi (đặt lại = cấp phát lại). */
function fitCanvas(canvas: HTMLCanvasElement, maxWidth: number): void {
  const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
  const scale = Math.min(dpr, maxWidth / Math.max(1, canvas.clientWidth));
  const w = String(Math.round(canvas.clientWidth * scale));
  const h = String(Math.round(canvas.clientHeight * scale));
  if (canvas.getAttribute("width") !== w) canvas.setAttribute("width", w);
  if (canvas.getAttribute("height") !== h) canvas.setAttribute("height", h);
}

/** Tạo pháo giấy trên `canvas`; vòng khung hình chỉ đăng ký khi đang có hạt. */
export function createConfetti(canvas: HTMLCanvasElement, scope: Scope, deps: { readonly rng: Rng; readonly quality: QualityPort }): Confetti {
  const g = canvas.getContext("2d");
  if (!g) return { burst: () => undefined, setPaused: () => undefined };
  let paused = false;
  let pool: ReturnType<typeof createParticlePool> | null = null;
  let run: Scope | null = null; // scope con cho một đợt pháo: tự đóng khi hết hạt
  return {
    burst(xRatio, yRatio) {
      const cap = particleCap(deps.quality.tier);
      if (cap === 0) return;
      fitCanvas(canvas, MAX_WIDTH.get(deps.quality.tier) ?? DEFAULT_WIDTH);
      pool ??= createParticlePool(cap, deps.rng, colorsOf(canvas));
      pool.burst(canvas.width * xRatio, canvas.height * yRatio, Math.min(cap, BURST));
      if (run && !run.disposed) return;
      const current = scope.child();
      run = current;
      current.frame((dt) => {
        if (!pool || paused) return;
        pool.step(dt);
        g.clearRect(0, 0, canvas.width, canvas.height);
        pool.draw(g);
        if (pool.alive === 0) current.dispose();
      });
    },
    setPaused(p) { paused = p; },
  };
}
