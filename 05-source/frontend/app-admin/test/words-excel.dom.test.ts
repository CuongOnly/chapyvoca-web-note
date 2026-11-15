/**
 * @file 05-source/frontend/app-admin/test/words-excel.dom.test.ts
 * @purpose Từ điển › Excel (add-dictionary-excel): chọn tệp → xem trước (bỏ dòng giữ nguyên, lý do từ chối bằng chữ) → "Áp" gửi đúng các dòng mới/đổi → báo kết quả; xuất gửi các dòng đang xem
 * @exports -
 * @reuses words/words-excel
 * @standards TS-03 (dữ liệu giả), SEC-25
 * @change openspec/changes/add-dictionary-excel
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ExportWordsButton, WordsImport } from "../src/words/words-excel";

let host: HTMLElement;
let root: Root;
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
const flush = async () => { for (let i = 0; i < 8; i += 1) await act(() => Promise.resolve()); };
const PREVIEW = { rows: [
  { row: 2, zh: "练习", pinyin: "liànxí", meaning: "luyện tập", wordType: "", hanViet: "", status: "new", reason: null },
  { row: 3, zh: "熊猫", pinyin: "xióngmāo", meaning: "gấu trúc", wordType: "", hanViet: "", status: "unchanged", reason: null },
  { row: 4, zh: "abc", pinyin: "x", meaning: "y", wordType: "", hanViet: "", status: "rejected", reason: "invalid_zh" },
] };
const calls: { url: string; body: string }[] = [];

beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  calls.length = 0;
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    calls.push({ url, body: typeof init?.body === "string" ? init.body : "" });
    if (url.endsWith("/import/preview")) return Promise.resolve(json(PREVIEW));
    if (url.endsWith("/import/apply")) return Promise.resolve(json({ applied: 1, rejected: 0 }));
    return Promise.resolve(new Response(new Blob(["x"]), { status: 200, headers: { "content-disposition": 'attachment; filename="chapyvoca-words-saved-2026-11-15.xlsx"' } }));
  }));
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:x", revokeObjectURL: () => undefined }));
});
afterEach(() => { act(() => { root.unmount(); }); host.remove(); vi.unstubAllGlobals(); });

describe("dictionary Excel panel", () => {
  it("previews a file, hides unchanged rows and applies only new/changed rows", async () => {
    const applied = vi.fn();
    act(() => { root.render(createElement(WordsImport, { onApplied: applied })); });
    const input = host.querySelector<HTMLInputElement>("[data-testid=words-file]");
    if (!input) throw new Error("no input");
    const file = new File([new Uint8Array([80, 75, 3, 4])], "words.xlsx");
    Object.defineProperty(input, "files", { value: [file] });
    act(() => { input.dispatchEvent(new Event("change", { bubbles: true })); });
    await flush();
    const items = [...host.querySelectorAll("[data-testid=words-preview] li")].map((li) => li.textContent);
    expect(items).toHaveLength(2);
    expect(items.join(" ")).toContain("abc");
    act(() => { host.querySelector<HTMLButtonElement>("[data-testid=words-apply]")?.click(); });
    await flush();
    const body: unknown = JSON.parse(calls.find((c) => c.url.endsWith("/import/apply"))?.body ?? "{}");
    expect(body).toEqual({ rows: [{ zh: "练习", pinyin: "liànxí", meaning: "luyện tập", wordType: "", hanViet: "" }] });
    expect(applied).toHaveBeenCalledOnce();
  });

  it("exports the rows being viewed", async () => {
    const rows = [{ zh: "练习", pinyin: "liànxí", meaning: "", wordType: "", hanViet: "Luyện Tập" }];
    act(() => { root.render(createElement(ExportWordsButton, { scope: "gaps", rows })); });
    act(() => { host.querySelector<HTMLButtonElement>("[data-testid=words-export-gaps]")?.click(); });
    await flush();
    expect(JSON.parse(calls.at(0)?.body ?? "{}")).toEqual({ scope: "gaps", rows });
  });
});
