// @purpose Roster rows: strict shape, trimming + NFC, limits, hostile strings (fake names only).
// @standards CC-13, TS-03, SEC-24
import { describe, expect, it } from "vitest";
import { parseWith, rosterRowSchema } from "../src/index";
import { validRow } from "./fixtures";

describe("roster row", () => {
  it("minimal row (code + fullName) is enough", () => {
    expect(parseWith(rosterRowSchema, { code: "HS2", fullName: "Lê Văn Bình" }).ok).toBe(true);
  });

  it("trims and NFC-normalises names (decomposed Vietnamese input)", () => {
    const decomposed = "Nguyễn An"; // ễ typed as e + combining marks
    const r = parseWith(rosterRowSchema, { code: " HS3 ", fullName: `  ${decomposed} ` });
    expect(r.ok && r.value).toMatchObject({ code: "HS3", fullName: "Nguyễn An" });
  });

  it.each([
    ["empty name", { ...validRow, fullName: "   " }],
    ["control characters", { ...validRow, fullName: "An\u0007" }],
    ["too long", { ...validRow, fullName: "A".repeat(101) }],
    ["bad code", { ...validRow, code: "HS 1;DROP" }],
    ["unknown column", { ...validRow, password: "x" }],
    ["birth year out of range", { ...validRow, birthYear: 2099 }],
  ])("rejects %s", (_why, row) => {
    expect(parseWith(rosterRowSchema, row).ok).toBe(false);
  });
});
