/**
 * @file 05-source/frontend/app-admin/test/plan-discounts.dom.test.ts
 * @purpose admin-configure-plan-discounts: % suy từ giá niêm yết + giá bán, xem trước giá mới; Lưu gửi đúng mã gói + %, hiện giá máy chủ trả; % ngoài 0–99 không cho lưu; lỗi 403 hiện tại chỗ; các gói khác không gửi gì
 * @exports -
 * @reuses react, react-dom/client, vitest, settings/plan-discounts
 * @standards CC-13, SEC-04
 * @change openspec/changes/admin-configure-plan-discounts
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sent: unknown[] = [];
let reply: unknown = { ok: true, value: { code: "m3", priceVnd: 133500 } };
const PLANS = [
  { code: "m1", months: 1, priceVnd: 89000, listPriceVnd: 89000, perMonthVnd: 89000, firstPriceVnd: 49000 },
  { code: "m3", months: 3, priceVnd: 160000, listPriceVnd: 267000, perMonthVnd: 53333, firstPriceVnd: null },
];
vi.mock("@classplay/api-client", () => ({
  getBillingPlans: () => Promise.resolve({ ok: true, value: { plans: PLANS } }),
  adminSetPlanDiscount: (input: unknown) => { sent.push(input); return Promise.resolve(reply); },
  toUserMessageKey: () => "error.forbidden",
}));

import { percentOf, PlanDiscounts, previewPrice } from "../src/settings/plan-discounts";

let host: HTMLDivElement;
let root: Root;
const flush = async (): Promise<void> => { for (let i = 0; i < 6; i += 1) await act(() => Promise.resolve()); };
const q = (sel: string): Element | null => host.querySelector(sel);
const qi = (sel: string): HTMLInputElement | null => host.querySelector<HTMLInputElement>(sel);
const qb = (sel: string): HTMLButtonElement | null => host.querySelector<HTMLButtonElement>(sel);
const type = (sel: string, value: string): void => {
  const el = qi(sel);
  if (!el) return;
  act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, value); el.dispatchEvent(new Event("input", { bubbles: true })); });
};

beforeEach(async () => {
  sent.length = 0;
  reply = { ok: true, value: { code: "m3", priceVnd: 133500 } };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => { root.render(createElement(PlanDiscounts)); });
  await flush();
});
afterEach(() => { act(() => { root.unmount(); }); host.remove(); });

describe("plan discounts", () => {
  it("derives the current percent and previews the server price", () => {
    expect(percentOf({ priceVnd: 160000, listPriceVnd: 267000 })).toBe(40);
    expect(previewPrice(89000, 30)).toBe(62300);
    expect(qi("[data-testid=plan-pct-m3]")?.value).toBe("40");
  });

  it("saves only the edited plan and shows the price the server returns", async () => {
    type("[data-testid=plan-pct-m3]", "50");
    expect(q("[data-testid=plan-row-m3]")?.textContent).toContain("133.500");
    act(() => { qb("[data-testid=plan-save-m3]")?.click(); });
    await flush();
    expect(sent).toEqual([{ body: { code: "m3", discountPercent: 50 } }]);
    expect(q("[data-testid=plan-row-m3] [role=status]")?.textContent).toContain("133.500");
  });

  it("blocks out-of-range percents and shows a server refusal in place", async () => {
    type("[data-testid=plan-pct-m1]", "100");
    expect(qb("[data-testid=plan-save-m1]")?.disabled).toBe(true);
    type("[data-testid=plan-pct-m1]", "30");
    reply = { ok: false, error: { status: 403, errorKey: "error.forbidden" } };
    act(() => { qb("[data-testid=plan-save-m1]")?.click(); });
    await flush();
    expect(q("[data-testid=plan-row-m1] [role=alert]")).not.toBeNull();
  });
});
