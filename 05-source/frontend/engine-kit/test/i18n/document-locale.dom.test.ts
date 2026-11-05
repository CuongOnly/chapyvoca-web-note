// @purpose Spec i18n: <html lang> follows the locale.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { applyDocumentLocale } from "../../src/i18n/document-locale";

describe("Vietnamese by default, English on request", () => {
  it("First start sets lang=vi, switching sets lang=en", () => {
    applyDocumentLocale(document, "vi");
    expect(document.documentElement.lang).toBe("vi");
    applyDocumentLocale(document, "en");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
  });
});
