/**
 * @file 05-source/frontend/app-classroom/test/site-footer-gift.dom.test.ts
 * @purpose Kiểm thử fix-footer-donate: thẻ "Tặng Chapy bó cỏ" hiện ở chân trang cả khi đã mở bán gói (miễn bật billing.donate), ẩn khi tắt billing.donate hoặc đang ở /tang-co
 * @exports -
 * @reuses react, react-dom/client, vitest, routes/site/site-footer
 * @standards CC-13, UX-01
 * @change openspec/changes/fix-footer-donate
 */
import { act, createElement, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

let saleOpen = true;
let donateEnabled = true;
let currentPath = "/";

vi.mock("../src/app/sale-open", () => ({ useSaleOpen: () => saleOpen }));
vi.mock("../src/app/site-settings-context", () => ({ useSiteSettings: () => ({ "billing.donate": donateEnabled }) }));
vi.mock("../src/app/router", () => ({ usePath: () => currentPath }));
vi.mock("../src/app/shell-context", () => ({ useT: () => (k: string) => k }));
vi.mock("../src/routes/shared/locale-switch", () => ({ LocaleSwitch: () => null }));
vi.mock("../src/routes/site/site-link", () => ({ SiteLink: ({ href, children }: { readonly href: string; readonly children?: ReactNode }) => createElement("a", { href }, children) }));
vi.mock("../src/routes/checkout/gift-quick", () => ({ GiftQuick: () => createElement("div", { "data-testid": "footer-gift" }) }));

import { SiteFooter } from "../src/routes/site/site-footer";

/** Vẽ chân trang, trả về khung donate (null nếu ẩn). */
async function renderFooterGift(): Promise<HTMLElement | null> {
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () => { createRoot(host).render(createElement(SiteFooter)); await Promise.resolve(); });
  return host.querySelector<HTMLElement>(".sf-gift-col");
}

afterEach(() => {
  document.body.replaceChildren();
  saleOpen = true;
  donateEnabled = true;
  currentPath = "/";
});

describe("SiteFooter donate card", () => {
  it("shows the donate card even when plan sales are open", async () => {
    expect(await renderFooterGift()).not.toBeNull();
  });

  it("hides the donate card when billing.donate is disabled", async () => {
    donateEnabled = false;
    expect(await renderFooterGift()).toBeNull();
  });

  it("hides the donate card on /tang-co to avoid duplicating the QR", async () => {
    currentPath = "/tang-co";
    expect(await renderFooterGift()).toBeNull();
  });
});
