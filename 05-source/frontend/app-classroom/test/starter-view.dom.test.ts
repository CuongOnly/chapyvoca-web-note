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

vi.mock("../src/app/shell-context", () => ({ useT: () => (k: string) => k }));

import { StarterView } from "../src/routes/learn/starter-view";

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
    await act(async () => { root.render(createElement(StarterView)); await Promise.resolve(); await Promise.resolve(); });

    expect(host.querySelector("[data-testid='starter-pinyin']")?.textContent).toContain("4 Thanh điệu");
    expect(host.querySelector("[data-testid='starter-pinyin']")?.textContent).toContain("21 Thanh mẫu");

    const radTab = host.querySelector<HTMLButtonElement>("[data-testid='starter-tab-radicals']");
    await act(async () => { radTab?.click(); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='starter-radicals']")?.textContent).toContain("Nhân");

    const strTab = host.querySelector<HTMLButtonElement>("[data-testid='starter-tab-strokes']");
    await act(async () => { strTab?.click(); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='starter-strokes']")?.textContent).toContain("7 Quy tắc thuận bút");
    root.unmount();
  });
});
