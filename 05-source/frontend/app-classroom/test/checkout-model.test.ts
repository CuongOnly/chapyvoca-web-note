/**
 * @file 05-source/frontend/app-classroom/test/checkout-model.test.ts
 * @purpose Trang Mua gói (phần thuần): tiền VND nguyên, % giảm theo giá niêm yết, đếm ngược hạn chờ, ngày dd/mm/yyyy không lệch múi giờ
 * @exports -
 * @reuses routes/checkout/checkout-model
 * @standards CC-13, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { describe, expect, it } from "vitest";
import { discountPercent, formatCountdown, formatDay, formatVnd, msLeft } from "../src/routes/checkout/checkout-model";

describe("checkout model", () => {
  it("formats whole VND with Vietnamese grouping", () => {
    expect(formatVnd(89000)).toBe("89.000 ₫");
    expect(formatVnd(961000)).toBe("961.000 ₫");
  });

  it("computes the discount against the list price", () => {
    expect(discountPercent(160000, 267000)).toBe(40);
    expect(discountPercent(961000, 3204000)).toBe(70);
    expect(discountPercent(89000, 89000)).toBe(0);
    expect(discountPercent(89000, 0)).toBe(0);
  });

  it("counts down to the pay-by time and never goes negative", () => {
    const now = Date.parse("2026-11-17T10:00:00Z");
    expect(msLeft("2026-11-18T10:00:00+00:00", now)).toBe(86_400_000);
    expect(msLeft("2026-11-18T17:00:00.123456+07:00", now)).toBe(86_400_123);
    expect(msLeft("2026-11-17T09:00:00Z", now)).toBe(0);
    expect(msLeft("not a date", now)).toBe(0);
    expect(formatCountdown(86_399_000)).toBe("23:59:59");
    expect(formatCountdown(61_000)).toBe("00:01:01");
    expect(formatCountdown(-5)).toBe("00:00:00");
  });

  it("shows the last day as dd/mm/yyyy without any time zone shift", () => {
    expect(formatDay("2027-02-28")).toBe("28/02/2027");
    expect(formatDay("odd")).toBe("odd");
  });
});
