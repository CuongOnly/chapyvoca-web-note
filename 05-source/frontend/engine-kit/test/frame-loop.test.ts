// @purpose Spec engine-core "One frame loop for the whole app": một vòng rAF, ưu tiên, tự dừng khi rảnh.
// @standards ALG-12, CC-13
import { describe, expect, it } from "vitest";
import { createFrameLoop } from "../src/index";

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

describe("One frame loop for the whole app", () => {
  it("Idle app", () => {
    const r = fakeRaf();
    const loop = createFrameLoop(r.raf, r.caf);
    const remove = loop.add(() => undefined);
    expect(r.pending()).toBe(1);
    remove();
    r.tick(16);
    expect(r.pending()).toBe(0);
    expect(loop.running).toBe(false);
  });

  it("runs tasks in priority order with dt, many tasks share one rAF", () => {
    const r = fakeRaf();
    const loop = createFrameLoop(r.raf, r.caf);
    const seen: string[] = [];
    loop.add((dt) => seen.push(`low:${String(dt)}`), 1);
    loop.add((dt) => seen.push(`high:${String(dt)}`), 10);
    expect(r.pending()).toBe(1);
    r.tick(100);
    r.tick(116);
    expect(seen).toEqual(["high:0", "low:0", "high:16", "low:16"]);
  });

  it("a throwing task does not stop the others and is reported", () => {
    const r = fakeRaf();
    const errors: unknown[] = [];
    const loop = createFrameLoop(r.raf, r.caf, (e) => { errors.push(e); });
    let ran = 0;
    loop.add(() => { throw new Error("boom"); }, 5);
    loop.add(() => { ran += 1; }, 1);
    r.tick(0);
    expect(ran).toBe(1);
    expect(errors).toHaveLength(1);
  });
});
