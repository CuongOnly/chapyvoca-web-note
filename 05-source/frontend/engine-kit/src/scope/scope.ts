/**
 * @file 05-source/frontend/engine-kit/src/scope/scope.ts
 * @purpose Phạm vi dọn dẹp: listener, timer, task khung hình, animation, scope con; dispose() giải phóng hết, idempotent. MỌI game dùng nó cho destroy()
 * @exports Cancellable, ScopeStats, Scope, createScope
 * @reuses scheduler/frame-loop
 * @standards rule 4 (destroy giải phóng tất cả), ALG-12
 * @change openspec/changes/engine-core
 */
import { sharedFrameLoop, type FrameLoop, type FrameTask } from "../scheduler/frame-loop";

/** Thứ huỷ được (WAAPI Animation, GSAP tween…). */
export interface Cancellable { cancel(): void }

/** Số tài nguyên còn sống (cho leak test). */
export interface ScopeStats { readonly listeners: number; readonly timers: number; readonly frames: number; readonly animations: number; readonly children: number }

/** Phạm vi sở hữu tài nguyên của một game hoặc một phần game. */
export interface Scope {
  readonly signal: AbortSignal;
  readonly disposed: boolean;
  on(target: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions): void;
  timeout(fn: () => void, ms: number): void;
  interval(fn: () => void, ms: number): void;
  frame(task: FrameTask, priority?: number): void;
  track<T extends Cancellable>(anim: T): T;
  /** Thêm hàm dọn; nếu scope đã đóng thì chạy ngay. */
  add(cleanup: () => void): void;
  child(): Scope;
  dispose(): void;
  stats(): ScopeStats;
}

type Kind = "listeners" | "timers" | "frames" | "animations";

/** Danh sách hàm dọn + bộ đếm theo loại tài nguyên. */
function createLedger() {
  const cleanups: (() => void)[] = [];
  const count = new Map<Kind, number>();
  const bump = (k: Kind, d: number): void => { count.set(k, (count.get(k) ?? 0) + d); };
  return {
    cleanups,
    /** Ghi nhận một tài nguyên loại `k`; `undo` giải phóng nó. */
    counted(k: Kind, undo: () => void): void {
      bump(k, 1);
      cleanups.push(() => { bump(k, -1); undo(); });
    },
    get: (k: Kind): number => count.get(k) ?? 0,
    /** Chạy mọi hàm dọn theo thứ tự ngược; một hàm lỗi không chặn các hàm khác. */
    drain(): void {
      for (const fn of cleanups.splice(0).reverse()) {
        try { fn(); } catch (error) { queueMicrotask(() => { throw error; }); }
      }
    },
  };
}

/** Tạo scope; abort của `parent` cũng dispose scope này. */
export function createScope(opts: { readonly parent?: AbortSignal; readonly loop?: FrameLoop } = {}): Scope {
  const ctrl = new AbortController();
  const ledger = createLedger();
  const children = new Set<Scope>();
  const loop = (): FrameLoop => opts.loop ?? sharedFrameLoop();
  const open = (): boolean => !ctrl.signal.aborted;
  const scope: Scope = {
    signal: ctrl.signal,
    get disposed() { return ctrl.signal.aborted; },
    on(t, type, fn, o) { if (open()) { t.addEventListener(type, fn, o); ledger.counted("listeners", () => { t.removeEventListener(type, fn, o); }); } },
    timeout(fn, ms) { if (open()) { const id = setTimeout(fn, ms); ledger.counted("timers", () => { clearTimeout(id); }); } },
    interval(fn, ms) { if (open()) { const id = setInterval(fn, ms); ledger.counted("timers", () => { clearInterval(id); }); } },
    frame(task, priority) { if (open()) ledger.counted("frames", loop().add(task, priority)); },
    track(anim) { if (open()) ledger.counted("animations", () => { anim.cancel(); }); else anim.cancel(); return anim; },
    add(cleanup) { if (open()) ledger.cleanups.push(cleanup); else cleanup(); },
    child() {
      const c = createScope({ parent: ctrl.signal, ...(opts.loop ? { loop: opts.loop } : {}) });
      children.add(c);
      c.add(() => children.delete(c));
      return c;
    },
    dispose() {
      if (!open()) return;
      for (const c of [...children]) c.dispose(); // con trước, cha sau
      ctrl.abort();
      ledger.drain();
    },
    stats: () => ({ listeners: ledger.get("listeners"), timers: ledger.get("timers"), frames: ledger.get("frames"), animations: ledger.get("animations"), children: children.size }),
  };
  if (opts.parent?.aborted) scope.dispose();
  else opts.parent?.addEventListener("abort", () => { scope.dispose(); }, { once: true });
  return scope;
}
