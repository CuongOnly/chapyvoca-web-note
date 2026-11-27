/**
 * @file 05-source/frontend/app-classroom/test/buy-plan-button.dom.test.ts
 * @purpose Kiểm thử add-quick-plans: một nút "Mở full 100%" → trang Mua gói cũ; ẩn khi chưa mở bán gói hoặc đã có gói còn hạn
 * @exports -
 * @reuses react, react-dom/client, vitest, routes/shared/buy-plan-button
 * @standards CC-13, UX-01
 * @change openspec/changes/add-quick-plans
 */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

let saleOpen = true;
let paid = false;
const navigateMock = vi.fn<(to: string) => void>();

vi.mock("../src/app/sale-open", () => ({ useSaleOpen: () => saleOpen }));
vi.mock("../src/routes/shared/pack-unlock", () => ({ useHasPaidPlan: () => paid }));
vi.mock("../src/app/router", () => ({ navigate: (to: string) => { navigateMock(to); } }));

import { BuyPlanButton } from "../src/routes/shared/buy-plan-button";

/** Vẽ nút, trả về nút (null nếu ẩn). */
async function renderButton(): Promise<HTMLButtonElement | null> {
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () => { createRoot(host).render(createElement(BuyPlanButton, { label: "Mở full 100%", testId: "buy" })); await Promise.resolve(); });
  return host.querySelector<HTMLButtonElement>("[data-testid='buy']");
}

afterEach(() => {
  document.body.replaceChildren();
  saleOpen = true;
  paid = false;
  navigateMock.mockClear();
});

describe("BuyPlanButton", () => {
  it("goes to the existing checkout page", async () => {
    const btn = await renderButton();
    expect(btn?.textContent).toBe("Mở full 100%");
    await act(async () => { btn?.click(); await Promise.resolve(); });
    expect(navigateMock).toHaveBeenCalledWith("/mua-goi");
  });

  it("is hidden before the sale opens and for learners who already have a plan", async () => {
    saleOpen = false;
    expect(await renderButton()).toBeNull();
    saleOpen = true;
    paid = true;
    expect(await renderButton()).toBeNull();
  });
});
