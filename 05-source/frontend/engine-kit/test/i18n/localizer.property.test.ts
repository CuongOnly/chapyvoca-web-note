// @purpose Property: the localizer never throws and never returns an empty string, whatever key/params arrive.
// @standards CC-13, TS-03 (synthetic data only)
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createLocalizer } from "../../src/i18n/localizer";

const catalog = { vi: { "a.b": "{x} {y}" }, en: { "a.b": "{y} {x}" } };

describe("localizer robustness", () => {
  it("t() is total", () => {
    fc.assert(
      fc.property(fc.constantFrom("vi" as const, "en" as const), fc.string({ minLength: 1 }),
        fc.dictionary(fc.string(), fc.oneof(fc.string(), fc.integer())), (locale, key, params) => {
          const out = createLocalizer(locale, { catalog }).t(key, params);
          expect(typeof out).toBe("string");
          expect(out.length).toBeGreaterThan(0);
        }),
    );
  });
});
