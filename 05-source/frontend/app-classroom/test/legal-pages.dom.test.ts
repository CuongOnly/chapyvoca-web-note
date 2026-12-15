/**
 * @file 05-source/frontend/app-classroom/test/legal-pages.dom.test.ts
 * @purpose Kiểm thử add-legal-pages (hướng miễn phí không thu tiền giống sotaygiaothong.io.vn): mặc định billing.saleMode=free & billing.donate=false & learning.unlockMode=free; 2 route pháp lý (/chinh-sach-bao-mat, /dieu-khoan), chân trang gắn đủ liên kết, và ô đồng ý mặc định bỏ trống
 * @exports -
 * @reuses @classplay/schemas, react, react-dom/client, vitest, app/router, routes/legal/legal-page, routes/shared/consent-check, routes/site/site-footer
 * @standards CC-13, SEC-05
 * @change openspec/changes/add-legal-pages
 */
import { parseSettingValue, resolveSettings } from "@classplay/schemas";
import { act, createElement, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

let mockSite: Record<string, unknown> = {};

vi.mock("../src/app/sale-open", () => ({ useSaleOpen: () => false }));
vi.mock("../src/app/site-settings-context", () => ({ useSiteSettings: () => mockSite }));
vi.mock("../src/app/router", async (orig) => {
  const actual = await orig<typeof import("../src/app/router")>();
  return { ...actual, usePath: () => "/" };
});
vi.mock("../src/app/shell-context", () => ({ useT: () => (k: string) => k }));
vi.mock("../src/routes/shared/locale-switch", () => ({ LocaleSwitch: () => null }));
vi.mock("../src/routes/site/site-layout", () => ({ SiteLayout: ({ children, testId }: { readonly children?: ReactNode; readonly testId?: string }) => createElement("div", { "data-testid": testId }, children) }));
vi.mock("../src/routes/site/site-link", () => ({ SiteLink: ({ href, children }: { readonly href: string; readonly children?: ReactNode }) => createElement("a", { href }, children) }));
vi.mock("../src/routes/checkout/gift-quick", () => ({ GiftQuick: () => null }));

import { routeOf } from "../src/app/router";
import { PrivacyPage, TermsPage } from "../src/routes/legal/legal-page";
import { ConsentCheck } from "../src/routes/shared/consent-check";
import { SiteFooter } from "../src/routes/site/site-footer";

async function renderNode(node: ReactNode): Promise<HTMLElement> {
  const host = document.createElement("div");
  document.body.append(host);
  await act(async () => { createRoot(host).render(node); await Promise.resolve(); });
  return host;
}

afterEach(() => {
  document.body.replaceChildren();
  mockSite = {};
});

describe("Free non-commercial mode and legal compliance (sotaygiaothong pattern)", () => {
  it("defaults to 100% free mode with sales and donate disabled", () => {
    const defaults = resolveSettings({});
    expect(defaults["billing.saleMode"]).toBe("free");
    expect(defaults["billing.donate"]).toBe(false);
    expect(defaults["learning.unlockMode"]).toBe("free");
    expect(routeOf("/chinh-sach-bao-mat")).toBe("privacy");
    expect(routeOf("/dieu-khoan")).toBe("terms");
    expect(parseSettingValue("legal.ecBadgeUrl", "javascript:alert(1)").ok).toBe(false);
  });

  it("renders privacy and terms pages matching non-commercial free model", async () => {
    const p = await renderNode(createElement(PrivacyPage));
    expect(p.textContent).toContain("91/2025/QH15");
    expect(p.textContent).toContain("gaoden1411@gmail.com");

    const t = await renderNode(createElement(TermsPage));
    expect(t.textContent).toContain("KHÔNG thực hiện chức năng đặt hàng");
    expect(t.textContent).toContain("Hỏi đáp (/hoi-dap)");
  });

  it("renders privacy and terms links in SiteFooter and keeps ConsentCheck unticked by default", async () => {
    const f = await renderNode(createElement(SiteFooter));
    const hrefs = Array.from(f.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/chinh-sach-bao-mat");
    expect(hrefs).toContain("/dieu-khoan");

    let agreed = false;
    const c = await renderNode(createElement(ConsentCheck, { id: "test-consent", checked: agreed, onChange: (v: boolean) => { agreed = v; } }));
    const box = c.querySelector<HTMLInputElement>("[data-testid='test-consent-box']");
    expect(box?.checked).toBe(false);
  });
});
