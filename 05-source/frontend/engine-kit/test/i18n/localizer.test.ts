// @purpose Spec i18n: runtime fallback chain and layering of the localizer.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it, vi } from "vitest";
import { createLocalizer } from "../../src/i18n/localizer";

const catalog = {
  vi: { "console.next": "Tiếp", "hello": "Chào {name}", "only.vi": "Chỉ có tiếng Việt" },
  en: { "console.next": "Next", "hello": "Hello {name}" },
} as const;

describe("No missing translations ship", () => {
  it("Missing key at runtime", () => {
    const onMissing = vi.fn();
    const t = createLocalizer("en", { catalog, onMissing });
    expect(t.t("console.next")).toBe("Next");
    expect(t.t("only.vi")).toBe("Chỉ có tiếng Việt");
    expect(t.t("nope.key")).toBe("nope.key");
    expect(() => t.t("nope.key", { x: 1 })).not.toThrow();
    expect(onMissing).toHaveBeenCalledWith("only.vi", "en");
  });

  it("reports each missing key once", () => {
    const onMissing = vi.fn();
    const t = createLocalizer("en", { catalog, onMissing });
    t.t("nope.key");
    t.t("nope.key");
    expect(onMissing).toHaveBeenCalledTimes(1);
  });
});

describe("Vietnamese by default, English on request", () => {
  it("formats params in the active locale", () => {
    expect(createLocalizer("vi", { catalog }).t("hello", { name: "An" })).toBe("Chào An");
    expect(createLocalizer("en", { catalog }).t("hello", { name: "An" })).toBe("Hello An");
  });

  it("published overrides win over bundled dictionaries", () => {
    const t = createLocalizer("en", { catalog, overrides: { en: { "console.next": "Continue" } } });
    expect(t.t("console.next")).toBe("Continue");
    expect(t.locale).toBe("en");
  });
});
