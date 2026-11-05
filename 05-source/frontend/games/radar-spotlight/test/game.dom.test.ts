// @purpose Vòng đời Đèn pha: quyết định (draw) trước khi quét, hiện đúng tên, reduced motion không quét, destroy giữa lúc quét không rò rỉ.
// @standards CC-13, TS-03, rule 1, rule 4, rule 8
import { gsap } from "gsap";
import { describe, expect, it } from "vitest";
import plugin from "../src/index";
import { fakeContext } from "./fake-context";

const button = (root: HTMLElement): HTMLButtonElement => {
  const b = root.querySelector<HTMLButtonElement>("[data-testid=spot-go]");
  if (!b) throw new Error("no button");
  return b;
};
const light = (root: HTMLElement): HTMLElement => {
  const l = root.querySelector<HTMLElement>("[data-testid=spot-light]");
  if (!l) throw new Error("no light");
  return l;
};

describe("The decision is logged before the light moves", () => {
  it("one press → one draw; the chosen card is marked and the name shown (reduced)", async () => {
    const container = document.createElement("div");
    const { ctx, probe } = fakeContext({ container, n: 30, pick: 17, reducedMotion: true });
    const game = await plugin.mount(ctx);
    await game.start();
    expect(container.querySelectorAll("[data-testid=spot-card]")).toHaveLength(30);
    button(container).click();
    button(container).click();
    expect(probe.draws).toBe(2); // reduced: lượt xong ngay → lần bấm thứ hai là lượt mới
    expect(container.querySelector(".rs-card.is-chosen")?.textContent).toContain("Bạn 17");
    expect(container.querySelector("[data-testid=spot-result]")?.textContent).toContain("Bạn 17");
    expect(gsap.getTweensOf(light(container))).toEqual([]);
    game.destroy();
  });

  it("pressing again while sweeping does not draw twice; the sweep completes on the chosen card", async () => {
    const container = document.createElement("div");
    const { ctx, probe } = fakeContext({ container, n: 12, pick: 5 });
    const game = await plugin.mount(ctx);
    await game.start();
    gsap.globalTimeline.timeScale(100);
    try {
      button(container).click();
      button(container).click();
      expect(probe.draws).toBe(1);
      await new Promise((r) => { setTimeout(r, 700); });
      expect(container.querySelector(".rs-card.is-chosen")?.getAttribute("data-index")).toBe("5");
      expect(container.querySelector("[data-testid=spot-result]")?.hasAttribute("hidden")).toBe(false);
    } finally {
      gsap.globalTimeline.timeScale(1);
      game.destroy();
    }
  });

  it("an empty class shows a hint and never draws", async () => {
    const container = document.createElement("div");
    const { ctx, probe } = fakeContext({ container, n: 0 });
    const game = await plugin.mount(ctx);
    await game.start();
    expect(container.querySelector("[data-testid=spot-empty]")).not.toBeNull();
    expect(button(container).disabled).toBe(true);
    expect(probe.draws).toBe(0);
    game.destroy();
  });
});

describe("The spotlight never leaks", () => {
  it("destroy mid-sweep kills the light tweens and empties the container", async () => {
    const container = document.createElement("div");
    const { ctx } = fakeContext({ container, n: 20 });
    const game = await plugin.mount(ctx);
    await game.start();
    button(container).click();
    const l = light(container);
    expect(gsap.getTweensOf(l).length).toBeGreaterThan(0);
    game.destroy();
    expect(gsap.getTweensOf(l)).toEqual([]);
    expect(container.childElementCount).toBe(0);
  });
});
