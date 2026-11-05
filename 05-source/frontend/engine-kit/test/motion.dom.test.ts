// @purpose Spec engine-core "Motion honours reduced motion": animate nhảy tới khung cuối khi yên tĩnh; token khớp DESIGN-SYSTEM §5.
// @standards rule 8, MOTION-MEDIA §1, CC-13
import { afterEach, describe, expect, it } from "vitest";
import { animate, createScope, DURATION, EASE, motionReduced } from "../src/index";

afterEach(() => {
  document.documentElement.removeAttribute("data-motion");
});

describe("Motion honours reduced motion", () => {
  it("Quiet mode", async () => {
    document.documentElement.setAttribute("data-motion", "reduced");
    expect(motionReduced()).toBe(true);
    const el = document.createElement("div");
    const scope = createScope();
    const started = performance.now();
    await animate(el, [{ opacity: "0" }, { opacity: "1", transform: "translateX(10px)" }], { duration: 900 }, scope);
    expect(performance.now() - started).toBeLessThan(50);
    expect(el.style.opacity).toBe("1");
    expect(el.style.transform).toBe("translateX(10px)");
    scope.dispose();
  });

  it("tokens mirror DESIGN-SYSTEM §5 (generated from tokens.json)", () => {
    expect(DURATION).toMatchObject({ instant: 80, quick: 160, base: 280, calm: 480, dramatic: 900 });
    expect(EASE.out).toBe("cubic-bezier(.23,1,.32,1)");
  });

  it("animate resolves immediately after the scope is disposed", async () => {
    const scope = createScope();
    scope.dispose();
    const el = document.createElement("div");
    await expect(animate(el, [{ opacity: "0" }, { opacity: "1" }], { duration: 500 }, scope)).resolves.toBeUndefined();
  });
});
