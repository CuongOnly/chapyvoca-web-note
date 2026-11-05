// @purpose Spec i18n: formatting follows the language.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { formatList, formatNumber } from "../../src/i18n/intl-format";

describe("Formatting follows the language", () => {
  it("Score shown in English", () => {
    expect(formatNumber(1250, "en")).toBe("1,250");
    expect(formatNumber(1250, "vi")).toBe("1.250");
  });
  it("lists use the locale conjunction", () => {
    expect(formatList(["An", "Bình", "Chi"], "en")).toBe("An, Bình, and Chi");
    expect(formatList(["An", "Bình", "Chi"], "vi")).toBe("An, Bình và Chi");
  });
});
