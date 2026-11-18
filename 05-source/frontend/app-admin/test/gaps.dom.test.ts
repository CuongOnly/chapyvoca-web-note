/**
 * @file 05-source/frontend/app-admin/test/gaps.dom.test.ts
 * @purpose Từ điển › "Từ còn thiếu" (add-dictionary-gaps): danh sách nạp qua Zod, lọc "Thiếu Hán Việt", từ đã lưu bị ẩn, tìm theo pinyin không dấu, "Điền" → form điền sẵn pinyin/Hán Việt; tệp hỏng → báo lỗi; lọc + trang thuần
 * @exports -
 * @reuses words/words-page, words/gaps-model
 * @standards TS-03 (dữ liệu giả), SEC-24
 * @change openspec/changes/add-dictionary-gaps
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { filterGaps, GAP_PAGE, loadGaps } from "../src/words/gaps-model";
import { WordsPage } from "../src/words/words-page";

let host: HTMLElement;
let root: Root;
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
const flush = async () => { for (let i = 0; i < 6; i += 1) await act(() => Promise.resolve()); };
const GAPS = {
  v: 1, kind: "zh-gaps",
  rows: [["练习", "liànxí", "Luyện Tập", "", "", 9, 0], ["每", "měi", "", "", "", 5, 0], ["好", "hǎo", "Hảo", "Tính từ", "", 3, 1]],
  examples: [["我每天练习听力。", "Tôi luyện nghe mỗi ngày."], ["好。", "Tốt."]],
};

beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(url.endsWith("zh-gaps.json") ? json(GAPS) : json({ words: [{ zh: "好", pinyin: "hǎo", meaning: "tốt", wordType: "Tính từ", hanViet: "Hảo" }] }))));
});
afterEach(() => { act(() => { root.unmount(); }); host.remove(); vi.unstubAllGlobals(); });

const click = (label: RegExp) => { act(() => { [...host.querySelectorAll("button")].find((b) => label.test(b.textContent))?.click(); }); };
const words = () => [...host.querySelectorAll("[data-testid=gaps-panel] tbody tr td:first-child")].map((e) => e.textContent);

describe("admin missing words", () => {
  it("lists gaps, hides saved words, filters by missing Hán Việt and fills the form", async () => {
    act(() => { root.render(createElement(WordsPage)); });
    await flush();
    act(() => { host.querySelector<HTMLButtonElement>("[data-testid=words-view-gaps]")?.click(); });
    await flush();
    expect(words()).toEqual(["练习", "每"]); // 好 đã lưu → ẩn
    expect(host.textContent).toContain("我每天练习听力。");
    click(/^Thiếu Hán Việt$/u); // console quản trị luôn tiếng Việt
    expect(words()).toEqual(["每"]);
    click(/^Tất cả$/u);
    act(() => { [...host.querySelectorAll<HTMLButtonElement>("[data-testid=gap-fill]")].at(0)?.click(); });
    const form = host.querySelector<HTMLFormElement>("[data-testid=word-form]");
    expect(form?.querySelector<HTMLInputElement>("input[name=zh]")?.value).toBe("练习");
    expect(form?.querySelector<HTMLInputElement>("input[name=pinyin]")?.value).toBe("liànxí");
    expect(form?.querySelector<HTMLInputElement>("input[name=hanViet]")?.value).toBe("Luyện Tập");
    expect(form?.querySelector<HTMLInputElement>("input[name=meaning]")?.value).toBe("");
  });

  it("rejects a broken list with a Result", async () => {
    const bad = await loadGaps("x", () => Promise.resolve(json({ v: 1, kind: "zh-gaps", rows: [["", 1]] })));
    expect(bad).toEqual({ ok: false, error: "invalid" });
    const down = await loadGaps("x", () => Promise.reject(new Error("offline")));
    expect(down).toEqual({ ok: false, error: "network" });
  });

  it("searches toneless pinyin and pages", () => {
    const rows: [string, string, string, string, string, number, number][] = Array.from({ length: GAP_PAGE + 5 }, (_, i) => [`字${String(i)}`, "zì", "Tự", "", "", 1, 0]);
    expect(filterGaps(rows, new Set(), { missing: "all", query: "zi", page: 1 }).rows).toHaveLength(5);
    expect(filterGaps(rows, new Set(), { missing: "all", query: "zi", page: 9 }).pages).toBe(2);
    expect(filterGaps([["练习", "liànxí", "Luyện Tập", "", "", 1, 0]], new Set(), { missing: "all", query: "lianxi", page: 0 }).total).toBe(1);
  });
});
