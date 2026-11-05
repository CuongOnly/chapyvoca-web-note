// @purpose Message params and .one/.other plurals.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { formatMessage } from "../../src/i18n/format-message";
import { mergeDictionaries, paramsOf } from "../../src/i18n/dictionary";

describe("formatMessage", () => {
  it("replaces known params and keeps unknown placeholders visible", () => {
    expect(formatMessage("{a} và {b}", { a: "Lan" })).toBe("Lan và {b}");
  });
  it("treats params as text (no markup interpretation)", () => {
    expect(formatMessage("Chào {name}", { name: "<b>x</b>" })).toBe("Chào <b>x</b>");
  });
});

describe("dictionary helpers", () => {
  it("paramsOf lists parameter names once, in order", () => {
    expect(paramsOf("{n} điểm cho {team}, {n}")).toEqual(["n", "team"]);
  });
  it("mergeDictionaries: later layers win and the result is frozen", () => {
    const merged = mergeDictionaries({ a: "1", b: "2" }, { b: "3" });
    expect(merged).toEqual({ a: "1", b: "3" });
    expect(Object.isFrozen(merged)).toBe(true);
  });
});
