## Interfaces (`05-source/frontend/engine-kit/src`, xuất qua `index.ts`)

```ts
// scope/scope.ts — rule 4, ALG-12
export interface Scope {
  readonly signal: AbortSignal;
  readonly disposed: boolean;
  on(target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions): void;
  timeout(fn: () => void, ms: number): void;
  interval(fn: () => void, ms: number): void;
  frame(task: FrameTask, priority?: number): void;   // đăng ký vào frame loop, tự gỡ khi dispose
  track(anim: Animation): Animation;                 // huỷ WAAPI animation khi dispose
  add(cleanup: () => void): void;
  child(): Scope;
  dispose(): void;                                   // idempotent; cũng chạy khi AbortSignal cha bị abort
  stats(): ScopeStats;                               // listeners, timers, frames, animations, children (cho leak test)
}
export function createScope(opts?: { parent?: AbortSignal; loop?: FrameLoop }): Scope;

// scheduler/frame-loop.ts — ALG-12
export type FrameTask = (dtMs: number, nowMs: number) => void;
export interface FrameLoop { add(task: FrameTask, priority?: number): () => void; readonly running: boolean; size(): number }
export function createFrameLoop(raf?: (cb: FrameRequestCallback) => number, caf?: (id: number) => void): FrameLoop;
export function sharedFrameLoop(): FrameLoop;      // vòng duy nhất của app (tạo lười, dùng window.rAF)

// quality/* — ALG-13
export function quickselect(a: Float32Array, n: number, k: number): number;   // phần tử nhỏ thứ k trong n phần tử đầu, O(n)
export interface FrameSampler { push(dtMs: number): void; p95(): number; count(): number; reset(): void }
export function createFrameSampler(size?: number): FrameSampler;            // ring buffer 120, scratch Float32Array cố định
export interface GovernorOptions { downAboveMs: number; upBelowMs: number; holdDownMs: number; holdUpMs: number }
export interface QualityGovernor extends QualityPort { sample(dtMs: number, nowMs: number): void }
export function createQualityGovernor(initial: QualityTier, opts?: Partial<GovernorOptions>): QualityGovernor;
export function probeTier(env: { cores?: number; memoryGb?: number; width: number; dpr: number }): QualityTier;

// motion/* — MOTION-MEDIA §1 (bậc 1 WAAPI), DESIGN-SYSTEM §5
export const DURATION / EASE                                  // sinh từ ui tokens.json (motion/tokens.generated.ts)
export function motionReduced(root?: HTMLElement): boolean;  // data-motion="reduced" hoặc prefers-reduced-motion
export function animate(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions, scope: Scope): Promise<void>;
export const presets: { pop; floatIn; stagger; spinTo }       // đều nhận scope, đều tôn trọng reduced motion

// fx/particle-pool.ts — ALG-12 (struct-of-arrays Float32Array, 0 cấp phát mỗi khung)
export interface ParticlePool { burst(x: number, y: number, n: number): void; step(dtMs: number): void;
  draw(ctx: CanvasRenderingContext2D): void; readonly alive: number }
export function createParticlePool(capacity: number, rng: Rng, colors: readonly string[]): ParticlePool;
export function particleCap(tier: QualityTier): number;      // high 400 · medium 160 · low 0 (low chỉ dùng ✓ + chữ)
```

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Duration/ease | ui tokens.json | engine-kit KHÔNG được import ui → `pnpm tokens:build` sinh thêm `engine-kit/src/motion/tokens.generated.ts` (một nguồn, tokens:check bao cả hai) |
| Rng | contracts.Rng | dùng cho hạt (không Math.random) |
| QualityPort | contracts | governor cài đặt đúng interface |

## Rejected approaches
- Nhiều vòng rAF (mỗi game/hiệu ứng một vòng) — giật trên máy yếu (ALG-12).
- Sắp xếp toàn mảng để lấy p95 — O(n log n) mỗi lần đo; dùng quickselect trên mảng scratch (ALG-13).

## Budgets
- engine-kit core ≤ 5 KB gzip; frame loop 0 cấp phát mỗi khung; particle step 400 hạt < 1 ms.
