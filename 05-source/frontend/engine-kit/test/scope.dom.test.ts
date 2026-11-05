// @purpose Spec engine-core "Nothing leaks after destroy": scope giải phóng mọi thứ, dispose idempotent, AbortSignal cha.
// @standards rule 4, ALG-12, CC-13
import { describe, expect, it, vi } from "vitest";
import { createFrameLoop, createScope } from "../src/index";

/** rAF giả: chạy tay từng khung. */
function fakeRaf() {
  const cbs = new Map<number, FrameRequestCallback>();
  let id = 0;
  return {
    raf: (cb: FrameRequestCallback) => { id += 1; cbs.set(id, cb); return id; },
    caf: (h: number) => { cbs.delete(h); },
    tick: (now: number) => { const run = [...cbs.values()]; cbs.clear(); for (const cb of run) cb(now); },
    pending: () => cbs.size,
  };
}

describe("Nothing leaks after destroy", () => {
  it("Mount and destroy twenty times", () => {
    vi.useFakeTimers();
    const r = fakeRaf();
    const loop = createFrameLoop(r.raf, r.caf);
    const target = new EventTarget();
    const spy = vi.fn();
    for (let i = 0; i < 20; i += 1) {
      const scope = createScope({ loop });
      scope.on(target, "ping", spy);
      scope.timeout(spy, 1000);
      scope.interval(spy, 500);
      scope.frame(() => undefined);
      scope.child().on(target, "ping", spy);
      expect(scope.stats()).toMatchObject({ listeners: 1, timers: 2, frames: 1, children: 1 });
      scope.dispose();
      expect(scope.stats()).toEqual({ listeners: 0, timers: 0, frames: 0, animations: 0, children: 0 });
    }
    target.dispatchEvent(new Event("ping"));
    vi.advanceTimersByTime(5000);
    expect(spy).not.toHaveBeenCalled();
    expect(loop.size()).toBe(0);
    r.tick(16);
    expect(r.pending()).toBe(0);
    vi.useRealTimers();
  });

  it("dispose is idempotent and runs cleanups once, children first", () => {
    const order: string[] = [];
    const scope = createScope();
    scope.child().add(() => order.push("child"));
    scope.add(() => order.push("parent"));
    scope.dispose();
    scope.dispose();
    expect(order).toEqual(["child", "parent"]);
    expect(scope.disposed).toBe(true);
    expect(scope.signal.aborted).toBe(true);
  });

  it("aborting the parent signal disposes the scope; registering after dispose is a no-op", () => {
    const ctrl = new AbortController();
    const scope = createScope({ parent: ctrl.signal });
    const cleanup = vi.fn();
    scope.add(cleanup);
    ctrl.abort();
    expect(cleanup).toHaveBeenCalledOnce();
    const late = vi.fn();
    scope.add(late);
    expect(late).toHaveBeenCalledOnce(); // chạy ngay vì scope đã đóng
  });

  it("fired timeouts and disposed children release their bookkeeping immediately", () => {
    vi.useFakeTimers();
    const scope = createScope();
    for (let i = 0; i < 100; i += 1) scope.timeout(() => undefined, 10);
    vi.advanceTimersByTime(20);
    expect(scope.stats().timers).toBe(0);
    for (let i = 0; i < 50; i += 1) scope.child().dispose();
    expect(scope.stats().children).toBe(0);
    scope.dispose();
    vi.useRealTimers();
  });

  it("tracked animations are cancelled on dispose", () => {
    const scope = createScope();
    const anim = { cancel: vi.fn() };
    scope.track(anim);
    scope.dispose();
    expect(anim.cancel).toHaveBeenCalledOnce();
  });
});
