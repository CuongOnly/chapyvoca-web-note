// @purpose Vòng đời Vòng quay: quyết định (draw) trước khi quay, hiện đúng tên, reduced motion không quay, destroy giữa lúc quay không rò rỉ.
// @standards CC-13, TS-03, rule 1, rule 4, rule 8
import { gsap } from "gsap";
import { describe, expect, it } from "vitest";
import plugin from "../src/index";
import { fakeContext } from "./fake-context";

const spinButton = (root: HTMLElement): HTMLButtonElement => {
  const b = root.querySelector<HTMLButtonElement>("[data-testid=wheel-spin]");
  if (!b) throw new Error("no spin button");
  return b;
};

describe("The decision is logged before the wheel moves", () => {
  it("one press → exactly one draw, and the drawn student is shown", async () => {
    const container = document.createElement("div");
    const { ctx, probe } = fakeContext({ container, n: 5, pick: 3, reducedMotion: true });
    const game = await plugin.mount(ctx);
    await game.start();
    spinButton(container).click();
    expect(probe.draws).toBe(1);
    expect(container.querySelector("[data-testid=wheel-result]")?.textContent).toContain("Bạn 3");
    game.destroy();
  });

  it("pressing again while spinning does not draw twice", async () => {
    const container = document.createElement("div");
    const { ctx, probe } = fakeContext({ container, n: 5 });
    const game = await plugin.mount(ctx);
    await game.start();
    spinButton(container).click();
    spinButton(container).click();
    expect(probe.draws).toBe(1);
    game.destroy();
  });

  it("an empty class shows a hint and never draws", async () => {
    const container = document.createElement("div");
    const { ctx, probe } = fakeContext({ container, n: 0 });
    const game = await plugin.mount(ctx);
    await game.start();
    expect(container.querySelector("[data-testid=wheel-empty]")).not.toBeNull();
    expect(probe.draws).toBe(0);
    game.destroy();
  });
});

describe("Full motion spin", () => {
  it("the spin timeline completes and reveals the decided student", async () => {
    const container = document.createElement("div");
    const { ctx } = fakeContext({ container, n: 6, pick: 4 });
    const game = await plugin.mount(ctx);
    await game.start();
    gsap.globalTimeline.timeScale(100); // tua nhanh 100× để test không chờ 6 giây
    try {
      spinButton(container).click();
      await new Promise((r) => { setTimeout(r, 600); });
      const card = container.querySelector("[data-testid=wheel-result]");
      expect(card?.hasAttribute("hidden")).toBe(false);
      expect(card?.textContent).toContain("Bạn 4");
      expect(container.querySelector(".mw-slice.is-winner")?.getAttribute("data-slice")).toBe("4");
      const pointer = container.querySelector(".mw-pointer");
      if (!pointer) throw new Error("no pointer");
      expect(gsap.getTweensOf(pointer).length).toBeLessThanOrEqual(1); // một tween kim dùng lại, không tạo mới mỗi vạch
      game.pause();
      expect(container.querySelector(".mw")?.hasAttribute("data-paused")).toBe(true);
      game.resume();
    } finally {
      gsap.globalTimeline.timeScale(1);
      game.destroy();
    }
  });
});

describe("Reduced motion and quiet mode skip the spin", () => {
  it("no rotation tween is created; the result appears at once", async () => {
    const container = document.createElement("div");
    const { ctx } = fakeContext({ container, n: 6, pick: 2, reducedMotion: true });
    const game = await plugin.mount(ctx);
    await game.start();
    spinButton(container).click();
    const wheel = container.querySelector<SVGGElement>("[data-testid=wheel-disc]");
    expect(wheel && gsap.getTweensOf(wheel)).toEqual([]);
    expect(container.querySelector("[data-testid=wheel-result]")?.hasAttribute("hidden")).toBe(false);
    game.destroy();
  });
});

describe("The wheel never leaks", () => {
  it("destroy mid-spin kills every tween and empties the container", async () => {
    const container = document.createElement("div");
    const { ctx } = fakeContext({ container, n: 8 });
    const game = await plugin.mount(ctx);
    await game.start();
    spinButton(container).click();
    const wheel = container.querySelector<SVGGElement>("[data-testid=wheel-disc]");
    if (!wheel) throw new Error("no wheel");
    expect(gsap.getTweensOf(wheel).length).toBeGreaterThan(0);
    game.destroy();
    expect(gsap.getTweensOf(wheel)).toEqual([]);
    expect(container.childElementCount).toBe(0);
  });

  it("mount/destroy 20 times leaves no listeners on window", async () => {
    const added: string[] = [];
    const orig = window.addEventListener.bind(window);
    const origRemove = window.removeEventListener.bind(window);
    window.addEventListener = (t: string, l: EventListenerOrEventListenerObject, o?: boolean | AddEventListenerOptions) => { added.push(t); orig(t, l, o); };
    window.removeEventListener = (t: string, l: EventListenerOrEventListenerObject, o?: boolean | EventListenerOptions) => { added.splice(added.indexOf(t), 1); origRemove(t, l, o); };
    try {
      for (let i = 0; i < 20; i += 1) {
        const container = document.createElement("div");
        const game = await plugin.mount(fakeContext({ container }).ctx);
        await game.start();
        game.destroy();
      }
      expect(added).toEqual([]);
    } finally {
      window.addEventListener = orig;
      window.removeEventListener = origRemove;
    }
  });
});
