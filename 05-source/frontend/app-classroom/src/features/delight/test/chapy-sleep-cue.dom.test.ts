/**
 * @file 05-source/frontend/app-classroom/src/features/delight/test/chapy-sleep-cue.dom.test.ts
 * @purpose Kiểm tra chữ báo ngủ của Chapy chỉ xuất hiện khi ngủ và vẫn hiện khi giảm chuyển động
 * @exports -
 * @reuses delight/chapy, delight/chapy-model, engine-kit/createScope
 * @standards rule 4, rule 8, PERFORMANCE §4
 * @change openspec/changes/update-home-chapy-art
 */
import { createScope } from "@classplay/engine-kit";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../delight.css";
import { mountChapy, type ChapyDeps } from "../chapy";
import { DEFAULT_MASCOT } from "../chapy-model";

const mountedScopes: ReturnType<typeof createScope>[] = [];

function mountSleepingChapy(reduced: boolean): void {
  const scope = createScope();
  mountedScopes.push(scope);
  const deps: ChapyDeps = {
    t: (key) => key,
    rng: { next: () => 0, int: () => 0 },
    reduced,
    cfg: { ...DEFAULT_MASCOT, idleSeconds: 15 },
    onHide: vi.fn(),
    now: () => Date.now(),
  };
  mountChapy(scope, deps);
}

afterEach(() => {
  mountedScopes.splice(0).forEach((scope) => { scope.dispose(); });
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe("Sleeping Chapy displays a sleep cue", () => {
  it("Chapy falls asleep", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    mountSleepingChapy(true);
    const cue = document.querySelector<HTMLElement>(".dl-chapy-sleep-cue");
    expect(cue?.hidden).toBe(true);

    await vi.advanceTimersByTimeAsync(16_000);
    expect(cue?.textContent).toBe("Z Z Z Z");
    expect(cue?.hidden).toBe(false);

    document.querySelector<HTMLElement>(".dl-chapy-body")?.click();
    expect(cue?.hidden).toBe(true);
  });

  it("Reduced motion is enabled", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    mountSleepingChapy(true);

    await vi.advanceTimersByTimeAsync(16_000);
    const cue = document.querySelector<HTMLElement>(".dl-chapy-sleep-cue");
    expect(cue?.textContent).toBe("Z Z Z Z");
    expect(cue?.hidden).toBe(false);
    expect(["", "none"]).toContain(cue && getComputedStyle(cue).animationName);
  });
});
