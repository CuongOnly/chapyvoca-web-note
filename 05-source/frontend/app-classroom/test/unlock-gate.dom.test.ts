/**
 * @file 05-source/frontend/app-classroom/test/unlock-gate.dom.test.ts
 * @purpose Kiểm thử fix-unlock-gate: màn che 2 dòng hiện cả khi cấp bị khoá TIẾN ĐỘ (Thương mại HSK 6), phần bị che không bấm được (inert), nút mua chỉ hiện khi đã mở bán, đếm theo tổng thật; nhóm chủ đề mở theo chuỗi (không nhảy cóc)
 * @exports -
 * @reuses react, react-dom/client, vitest, routes/learn/{learn-bits,topic-picker}
 * @standards CC-13, UX-01, WCAG (inert)
 * @change openspec/changes/fix-unlock-gate
 */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

let access: "open" | "paid" | "progress" = "progress";
let saleOpen = true;

vi.mock("../src/app/site-settings-context", () => ({ useSiteSettings: () => ({}), useI18nOverrides: () => ({}) }));
vi.mock("../src/app/sale-open", () => ({ useSaleOpen: () => saleOpen }));
vi.mock("../src/routes/shared/pack-unlock", () => ({ useUnlocked: () => false, useHasPaidPlan: () => false }));
vi.mock("../src/routes/shared/level-gate", () => ({
  useLevelAccess: () => access,
  useLevelGate: () => ({ need: 100, mode: "progressive_or_paid", paidBypass: false, reachable: () => access !== "progress", before: () => ({ level: "5", done: 40 }) }),
}));

import { createMemoryPreferenceStore } from "@classplay/storage";
import type { ReactNode } from "react";
import { ShellProvider } from "../src/app/shell-context";
import { DEFAULT_SHELL_STATE } from "../src/app/shell-state";
import { PreviewCurtain } from "../src/routes/learn/learn-bits";
import { openGroupCount } from "../src/routes/learn/topic-picker";

const inShell = (children: ReactNode) => createElement(ShellProvider, { prefs: createMemoryPreferenceStore(), initial: DEFAULT_SHELL_STATE, children });

/** Vẽ màn che cho HSK 6 với `total` mục, trả về khung chứa. */
async function renderCurtain(total: number): Promise<HTMLElement> {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const rows = createElement("ul", null, createElement("li", null, createElement("button", { type: "button", "data-testid": "hidden-row" }, "x")));
  await act(async () => { root.render(inShell(createElement(PreviewCurtain, { level: "6", total, children: rows }))); await Promise.resolve(); });
  return host;
}

afterEach(() => {
  document.body.replaceChildren();
  access = "progress";
  saleOpen = true;
});

describe("PreviewCurtain", () => {
  it("covers a progress-locked level (Thương mại HSK 6) with inert rows and a buy button when the sale is open", async () => {
    const host = await renderCurtain(910);
    const curtain = host.querySelector("[data-testid='preview-curtain']");
    expect(curtain?.getAttribute("data-lock")).toBe("progress");
    expect(curtain?.textContent).toContain("908");
    expect(host.querySelector(".ln-curtain__blur")?.hasAttribute("inert")).toBe(true);
    expect(host.querySelector("[data-testid='curtain-unlock']")).not.toBeNull();
  });

  it("hides the buy button before the sale opens (cannot buy yet)", async () => {
    saleOpen = false;
    const host = await renderCurtain(910);
    expect(host.querySelector("[data-testid='preview-curtain']")).not.toBeNull();
    expect(host.querySelector("[data-testid='curtain-unlock']")).toBeNull();
  });

  it("shows nothing when the level is open or nothing is hidden", async () => {
    access = "open";
    expect((await renderCurtain(910)).querySelector("[data-testid='preview-curtain']")).toBeNull();
    access = "paid";
    expect((await renderCurtain(2)).querySelector("[data-testid='preview-curtain']")).toBeNull();
  });
});

describe("openGroupCount", () => {
  it("opens topic groups as a chain: a later group never opens past a locked one", () => {
    const g = (learned: number, total = 10) => ({ learned, total });
    expect(openGroupCount([g(5), g(10), g(0)], 100)).toBe(1);
    expect(openGroupCount([g(10), g(3), g(10)], 100)).toBe(2);
    expect(openGroupCount([g(10), g(10), g(0)], 100)).toBe(3);
    expect(openGroupCount([], 100)).toBe(0);
  });
});
