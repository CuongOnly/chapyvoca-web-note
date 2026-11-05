/**
 * @file 05-source/frontend/engine-kit/src/scope/scope.ts
 * @purpose Phạm vi dọn dẹp: listener, timer, task khung hình, animation, scope con; dispose() giải phóng hết, idempotent. MỌI game dùng nó cho destroy()
 * @exports Cancellable, ScopeStats, Scope, createScope
 * @reuses scheduler/frame-loop
 * @standards rule 4 (destroy giải phóng tất cả; tài nguyên tự kết thúc được xoá khỏi sổ ngay), ALG-12
 * @change openspec/changes/engine-core
 */
import { sharedFrameLoop, type FrameLoop, type FrameTask } from "../scheduler/frame-loop";

/** Thứ huỷ được (WAAPI Animation, GSAP tween…); nếu có `finished` thì scope tự xoá nó khỏi sổ khi xong. */
export interface Cancellable { cancel(): void; readonly finished?: Promise<unknown> }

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

type Kind = "listeners" | "timers" | "frames" | "animations" | "other";
interface Item { readonly kind: Kind; readonly undo: () => void }
/** release: dọn và xoá khỏi sổ; drop: chỉ xoá khỏi sổ (tài nguyên đã tự kết thúc). */
interface Handle { readonly release: () => void; readonly drop: () => void }

/** Sổ tài nguyên: Set nên mỗi mục được xoá O(1) ngay khi hết hạn — không phình bộ nhớ suốt tiết học. */
function createLedger() {
  const items = new Set<Item>();
  const count = (k: Kind): number => [...items].filter((i) => i.kind === k).length;
  return {
    /** Ghi nhận một tài nguyên loại `k`; `undo` giải phóng nó. */
    counted(kind: Kind, undo: () => void): Handle {
      const item: Item = { kind, undo };
      items.add(item);
      return { release: () => { if (items.delete(item)) undo(); }, drop: () => { items.delete(item); } };
    },
    count,
    /** Chạy mọi hàm dọn theo thứ tự ngược; một hàm lỗi không chặn các hàm khác. */
    drain(): void {
      const all = [...items].reverse();
      items.clear();
      for (const i of all) {
        try { i.undo(); } catch (error) { queueMicrotask(() => { throw error; }); }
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
    timeout(fn, ms) { // đã chạy → xoá khỏi sổ ngay
      if (open()) { const h = ledger.counted("timers", () => { clearTimeout(id); }); const id = setTimeout(() => { h.drop(); fn(); }, ms); }
    },
    interval(fn, ms) { if (open()) { const id = setInterval(fn, ms); ledger.counted("timers", () => { clearInterval(id); }); } },
    frame(task, priority) { if (open()) ledger.counted("frames", loop().add(task, priority)); },
    track(anim) {
      if (!open()) { anim.cancel(); return anim; }
      const h = ledger.counted("animations", () => { anim.cancel(); });
      anim.finished?.then(h.drop, h.drop); // xong hoặc bị huỷ → xoá khỏi sổ
      return anim;
    },
    add(cleanup) { if (open()) ledger.counted("other", cleanup); else cleanup(); },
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
    stats: () => ({ listeners: ledger.count("listeners"), timers: ledger.count("timers"), frames: ledger.count("frames"), animations: ledger.count("animations"), children: children.size }),
  };
  if (opts.parent?.aborted) scope.dispose();
  else opts.parent?.addEventListener("abort", () => { scope.dispose(); }, { once: true, signal: ctrl.signal }); // tự gỡ khi scope này bị huỷ trước
  return scope;
}
