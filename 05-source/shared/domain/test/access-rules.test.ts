/**
 * @file 05-source/shared/domain/test/access-rules.test.ts
 * @purpose Luật mở nội dung (add-launch-access): bán gói theo chế độ (hẹn ngày theo giờ Việt Nam / miễn phí / bán ngay, cài đặt sai → an toàn = chưa bán) và học lên theo tiến độ (HSK 1–3 luôn mở, HSK 4+ cần ≥ N% cấp trước, N = 0 tắt)
 * @exports -
 * @reuses zh/access-rules
 * @standards CC-01
 * @change openspec/changes/add-launch-access
 */
import { describe, expect, it } from "vitest";
import { isLevelReachable, isSaleOpen, previousLevelOf, saleOpensAt } from "../src/zh/access-rules";

describe("sale mode", () => {
  const at = (iso: string): Date => new Date(iso);
  it("opens on the scheduled day at 00:00 Vietnam time", () => {
    const s = { "billing.saleMode": "scheduled", "billing.saleOpensAt": "2026-12-19" };
    expect(isSaleOpen(s, at("2026-12-18T16:59:59Z"))).toBe(false);
    expect(isSaleOpen(s, at("2026-12-18T17:00:00Z"))).toBe(true);
  });
  it("free never sells, open always sells, broken settings never sell", () => {
    const now = at("2030-01-01T00:00:00Z");
    expect(isSaleOpen({ "billing.saleMode": "free", "billing.saleOpensAt": "2020-01-01" }, now)).toBe(false);
    expect(isSaleOpen({ "billing.saleMode": "open", "billing.saleOpensAt": "2099-01-01" }, now)).toBe(true);
    expect(isSaleOpen({ "billing.saleOpensAt": "not a day" }, now)).toBe(false);
    expect(saleOpensAt("2026-02-30")?.toISOString() ?? null).not.toBeNull(); // JS tự lăn ngày — vẫn là một mốc hợp lệ
    expect(saleOpensAt(42)).toBeNull();
  });
});

describe("progress gate", () => {
  const done = new Map([["3", 69], ["4", 70]]);
  const pct = (l: string): number => done.get(l) ?? 0;
  it("keeps HSK 1–3 open and needs the previous level for HSK 4+", () => {
    expect(["1", "2", "3"].map((l) => previousLevelOf(l))).toEqual([null, null, null]);
    expect(previousLevelOf("7-9")).toBe("6");
    expect(isLevelReachable("3", pct, 70)).toBe(true);
    expect(isLevelReachable("4", pct, 70)).toBe(false);
    expect(isLevelReachable("5", pct, 70)).toBe(true);
    expect(isLevelReachable("4", pct, 0)).toBe(true);
  });
  it("opens up to startLevel + 1 when learner picks HSK 3 (HSK 1–4 open, HSK 5 needs 70% HSK 4)", () => {
    const low = new Map([["4", 69], ["5", 0]]);
    const pctLow = (l: string): number => low.get(l) ?? 0;
    expect(["1", "2", "3", "4"].map((l) => previousLevelOf(l, "3"))).toEqual([null, null, null, null]);
    expect(previousLevelOf("5", "3")).toBe("4");
    expect(isLevelReachable("4", pctLow, 70, { startLevel: "3" })).toBe(true);
    expect(isLevelReachable("5", pctLow, 70, { startLevel: "3" })).toBe(false);
    expect(isLevelReachable("5", pct, 70, { startLevel: "3" })).toBe(true);
  });
  it("opens all levels when progress gate is disabled", () => {
    const zero = (): number => 0;
    expect(isLevelReachable("5", zero, 70, { startLevel: "3", enabled: false })).toBe(true);
    expect(isLevelReachable("7-9", zero, 70, { startLevel: "1", enabled: false })).toBe(true);
  });
});
