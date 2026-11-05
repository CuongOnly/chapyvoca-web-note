// @purpose Plural selection through sibling keys <key>.one / <key>.other.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { createLocalizer } from "../../src/i18n/localizer";

const catalog = {
  vi: { "score.points.other": "{count} điểm" },
  en: { "score.points.one": "{count} point", "score.points.other": "{count} points" },
};

describe("plurals", () => {
  it("English picks one/other from count", () => {
    const t = createLocalizer("en", { catalog });
    expect(t.t("score.points", { count: 1 })).toBe("1 point");
    expect(t.t("score.points", { count: 5 })).toBe("5 points");
  });
  it("Vietnamese has only other", () => {
    expect(createLocalizer("vi", { catalog }).t("score.points", { count: 1 })).toBe("1 điểm");
  });
});
