// @purpose Spec "Inputs are parsed at every boundary": safe parse, poison keys, Result shape, error key.
// @standards CC-13, TS-03 (synthetic data only)
import { describe, expect, it } from "vitest";
import { parseWith, rosterRowSchema } from "../src/index";
import { validRow } from "./fixtures";

describe("Inputs are parsed at every boundary", () => {
  it("Roster row with an unknown key", () => {
    const hostile: unknown = JSON.parse('{"code":"HS1","fullName":"An","__proto__":{"admin":true}}');
    const r = parseWith(rosterRowSchema, hostile);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.errorKey).toBe("error.validation");
  });

  it.each(["constructor", "prototype"])("rejects poison key %s at any depth", (key) => {
    const hostile: unknown = JSON.parse(`{"code":"HS1","fullName":"An","x":{"${key}":1}}`);
    expect(parseWith(rosterRowSchema, hostile).ok).toBe(false);
  });

  it("rejects absurdly deep input without stack overflow", () => {
    let deep: unknown = 1;
    for (let i = 0; i < 10_000; i += 1) deep = { a: deep };
    expect(parseWith(rosterRowSchema, deep).ok).toBe(false);
  });

  it("returns ok with the parsed value", () => {
    const r = parseWith(rosterRowSchema, validRow);
    expect(r).toEqual({ ok: true, value: validRow });
  });

  it("issues carry dotted paths", () => {
    const r = parseWith(rosterRowSchema, { ...validRow, birthYear: 1800 });
    expect(r.ok ? [] : r.error.issues.map((i) => i.path)).toContain("birthYear");
  });
});
