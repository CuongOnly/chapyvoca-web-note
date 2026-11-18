/**
 * @file 05-source/frontend/app-classroom/src/features/delight/test/chapy-sleep-cue.dom.test.ts
 * @purpose Chapy trên DOM: không tự ngủ dù lâu không chạm; chạm 1 → chạy nhanh, 2 → khóc, 3 → ngủ + chữ “Z Z Z Z” (vẫn hiện khi giảm chuyển động); chạm khi ngủ → dậy; ngủ đủ idleSeconds → tự dậy
 * @exports -
 * @reuses delight/chapy, delight/chapy-model, engine-kit/createScope
 * @standards rule 4, rule 8, PERFORMANCE §4
 * @change openspec/changes/update-home-chapy-art, openspec/changes/update-mascot-taps
 */
import { createScope } from "@classplay/engine-kit";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../delight.css";
import { mountChapy, type ChapyDeps } from "../chapy";
import { DEFAULT_MASCOT } from "../chapy-model";

const mountedScopes: ReturnType<typeof createScope>[] = [];

function mount(reduced: boolean): { readonly root: HTMLElement; readonly cue: HTMLElement; readonly tap: () => void } {
  const scope = createScope();
  mountedScopes.push(scope);
  const deps: ChapyDeps = { t: (key) => key, rng: { next: () => 0, int: () => 0 }, reduced, cfg: { ...DEFAULT_MASCOT, idleSeconds: 15 }, onHide: vi.fn(), now: () => Date.now() };
  mountChapy(scope, deps);
  const root = document.querySelector<HTMLElement>(".dl-chapy");
  const cue = document.querySelector<HTMLElement>(".dl-chapy-sleep-cue");
  const body = document.querySelector<HTMLElement>(".dl-chapy-body");
  if (!root || !cue || !body) throw new Error("not mounted");
  return { root, cue, tap: () => { body.click(); } };
}

afterEach(() => {
  mountedScopes.splice(0).forEach((scope) => { scope.dispose(); });
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe("Chapy reacts to taps", () => {
  it("never sleeps by itself; 1 tap dash, 2 taps cry, 3 taps sleep with the cue; a tap wakes it", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const c = mount(true);
    await vi.advanceTimersByTimeAsync(300_000);
    expect(c.root.dataset["pose"]).not.toBe("sleep");
    expect(c.cue.hidden).toBe(true);
    c.tap();
    expect(c.root.dataset["dash"]).toBe("yes");
    c.tap();
    expect(c.root.dataset["pose"]).toBe("cry");
    c.tap();
    expect(c.root.dataset["pose"]).toBe("sleep");
    expect(c.cue.textContent).toBe("Z Z Z Z");
    expect(c.cue.hidden).toBe(false);
    expect(["", "none"]).toContain(getComputedStyle(c.cue).animationName); // giảm chuyển động: chữ đứng yên
    c.tap();
    expect(c.cue.hidden).toBe(true);
  });

  it("wakes up by itself after the admin rest time", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const c = mount(true);
    c.tap(); c.tap(); c.tap();
    expect(c.root.dataset["pose"]).toBe("sleep");
    await vi.advanceTimersByTimeAsync(21_000); // idleSeconds 15 + một nhịp 10 s kiểm tra
    expect(c.root.dataset["pose"]).not.toBe("sleep");
  });
});
