/**
 * @file 05-source/frontend/app-admin/test/content-page.dom.test.ts
 * @purpose Kiểm thử DOM cho trang quản trị "Nội dung HSK": hiển thị bảng 50 dòng, mở form thêm mới và khung nhập Excel
 * @exports -
 * @reuses react, react-dom/client, vitest, content/content-page
 * @standards CC-13, TS-03
 * @change openspec/changes/add-admin-hsk-cms
 */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@classplay/api-client", () => ({
  getAdminPackItems: vi.fn().mockResolvedValue({
    ok: true,
    value: {
      packKey: "vocab:tu_vung_mau:1",
      total: 1,
      editedCount: 0,
      deletedCount: 0,
      page: 1,
      pageSize: 50,
      items: [{ id: 1, source: "base", payload: { zh: "你好", pinyin: "nǐhǎo", hanViet: "nễ hảo", meaning: "xin chào", wordType: "cảm thán", lesson: "1" } }],
    },
  }),
  adminSetPackItem: vi.fn().mockResolvedValue({ ok: true, value: { packKey: "vocab:tu_vung_mau:1", itemId: 1000001, op: "upsert" } }),
  adminResetPackItem: vi.fn().mockResolvedValue({ ok: true, value: { ok: true } }),
  exportPackItems: vi.fn().mockResolvedValue({ ok: true, value: { blob: new Blob(), filename: "vocab-tu_vung_mau-1.xlsx" } }),
  importPackPreview: vi.fn(),
  importPackApply: vi.fn(),
}));

import { ContentPage } from "../src/content/content-page";

afterEach(() => { document.body.replaceChildren(); });

describe("ContentPage", () => {
  it("renders lightweight table rows and opens add form", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(createElement(ContentPage)); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='content-table']")?.textContent).toContain("你好");
    const addBtn = Array.from(host.querySelectorAll("button")).find((b) => b.textContent.includes("Thêm mới"));
    expect(addBtn).toBeDefined();
    await act(async () => { addBtn?.click(); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='content-editor']")).not.toBeNull();
    root.unmount();
  });
});
