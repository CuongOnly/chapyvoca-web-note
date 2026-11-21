/**
 * @file 05-source/frontend/app-classroom/test/starter-view.dom.test.ts
 * @purpose Kiểm thử DOM cho phần Mở đầu trước HSK 1 (/hoc/mo-dau): nạp starter.json, hiển thị Pinyin & Thanh điệu mặc định, chuyển sang 50 Bộ thủ (lọc) và Nét & Thuận bút
 * @exports -
 * @reuses node:fs, node:path, react, react-dom/client, vitest, routes/learn/starter-view
 * @standards CC-13, TS-03
 * @change openspec/changes/add-zh-starter-module
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createMemoryPreferenceStore } from "@classplay/storage";
import { ShellProvider } from "../src/app/shell-context";
import { DEFAULT_SHELL_STATE } from "../src/app/shell-state";
import vi_ from "../src/routes/learn/i18n/starter-vi.json";
import { StarterView } from "../src/routes/learn/starter-view";

/** Phần Mở đầu trong ShellProvider thật (tiếng Việt mặc định). */
const view = () => createElement(ShellProvider, { prefs: createMemoryPreferenceStore(), initial: DEFAULT_SHELL_STATE, children: createElement(StarterView) });

const PACK_PATH = join(import.meta.dirname, "..", "public", "packs", "zh", "starter.json");
const PACK_RAW: unknown = JSON.parse(readFileSync(PACK_PATH, "utf8"));

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("StarterView", () => {
  it("loads starter.json and switches between Pinyin, 50 Radicals, and Strokes tabs", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(PACK_RAW), { status: 200 }));
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(view()); await Promise.resolve(); await Promise.resolve(); });

    expect(host.querySelector("[data-testid='starter-pinyin']")?.textContent).toContain(vi_["starter.tones"]);
    expect(host.querySelector("[data-testid='starter-pinyin']")?.textContent).toContain(vi_["starter.initials"]);

    const radTab = host.querySelector<HTMLButtonElement>("[data-testid='starter-tab-radicals']");
    await act(async () => { radTab?.click(); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='starter-radicals']")?.textContent).toContain("Nhân");

    const strTab = host.querySelector<HTMLButtonElement>("[data-testid='starter-tab-strokes']");
    await act(async () => { strTab?.click(); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='starter-strokes']")?.textContent).toContain(vi_["starter.rules"]);
    root.unmount();
  });

  it("moves between tabs with arrow keys and links the panel to the chosen tab", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(PACK_RAW), { status: 200 }));
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(view()); await Promise.resolve(); await Promise.resolve(); });
    const list = host.querySelector("[role='tablist']");
    await act(async () => { list?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); await Promise.resolve(); });
    const chosen = host.querySelector("[role='tab'][aria-selected='true']");
    expect(chosen?.getAttribute("data-testid")).toBe("starter-tab-strokes");
    expect(host.querySelector("[role='tabpanel']")?.getAttribute("aria-labelledby")).toBe(chosen?.id);
    expect(document.activeElement).toBe(chosen);
    root.unmount();
  });
});
