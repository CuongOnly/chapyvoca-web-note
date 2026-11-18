/**
 * @file 05-source/frontend/app-admin/test/careers.dom.test.ts
 * @purpose Trang Nghề nghiệp của quản trị: hướng dẫn 4 bước + thẻ nghề (Bản gốc / Đã sửa, số bài/từ/câu); chọn thẻ → chi tiết từng bài (bảng từ vựng, mẫu câu 50 câu/trang có tìm kiếm); nhập Excel có lỗi → bảng lỗi theo trang/dòng, không có nút Áp dụng; tệp hợp lệ → tóm tắt trước/sau → Áp dụng gửi lại đúng tệp
 * @exports -
 * @reuses careers/careers-page, careers/career-import
 * @standards CC-13 (dữ liệu giả), UX (xem trước rồi mới ghi)
 * @change openspec/changes/add-career-content
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CareerImport } from "../src/careers/career-import";
import { CareersPage } from "../src/careers/careers-page";

let host: HTMLElement;
let root: Root;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const flush = async () => { for (let i = 0; i < 8; i += 1) await act(() => Promise.resolve()); };
const META = { id: "ke-toan", title: "Kế toán – tài chính", titleZh: "会计", icon: "📒", color: "grass", summary: "Hoá đơn, thuế.", level: "4", lessons: [{ id: "hoa-don", title: "Hoá đơn & thuế", titleZh: "发票", summary: "VAT" }] };
const PHRASES = Array.from({ length: 60 }, (_, i) => [`发票${String(i)}号。`, `fāpiào ${String(i)} hào.`, `Hoá đơn số ${String(i)}.`]);
const PACK = { v: 1, kind: "career", id: "ke-toan", lessons: [{ id: "hoa-don", scenario: "Đối tác xuất sai hoá đơn.", vocab: [["发票", "fāpiào", "hoá đơn", "Danh từ"]], phrases: PHRASES, dialogue: [] }] };
const COUNTS = { lessons: 1, vocab: 1, phrases: 60, dialogue: 0 };
let previewBody: unknown = null;
const calls: { url: string; body: string }[] = [];

beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  calls.length = 0;
  vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
    calls.push({ url, body: typeof init?.body === "string" ? init.body : "" });
    if (url.endsWith("/api/admin/careers")) return Promise.resolve(json({ careers: [{ meta: META, edited: true, updatedAt: "2026-11-18T10:00:00.000Z", updatedBy: "adm", counts: COUNTS }] }));
    if (url.endsWith("/api/admin/careers/ke-toan")) return Promise.resolve(json({ meta: META, pack: PACK, edited: true }));
    if (url.endsWith("/import/preview")) return Promise.resolve(json(previewBody));
    if (url.endsWith("/import/apply")) return Promise.resolve(json({ id: "ke-toan", lessons: 1, phrases: 61 }));
    return Promise.resolve(json({}, 404));
  }));
});
afterEach(() => { act(() => { root.unmount(); }); host.remove(); vi.unstubAllGlobals(); });

/** Chọn một tệp giả cho ô nhập. */
function pickFile(): void {
  const input = host.querySelector<HTMLInputElement>("[data-testid=career-file]");
  if (!input) throw new Error("no file input");
  Object.defineProperty(input, "files", { value: [new File([new Uint8Array([80, 75, 3, 4])], "ke-toan.xlsx")] });
  act(() => { input.dispatchEvent(new Event("change", { bubbles: true })); });
}

describe("Careers admin page", () => {
  it("shows the guide and career cards, then one career with lessons and paged phrases", async () => {
    act(() => { root.render(createElement(CareersPage)); });
    await flush();
    expect(host.querySelectorAll(".ad-steps li")).toHaveLength(4);
    const card = host.querySelector<HTMLButtonElement>("[data-testid=career-card-ke-toan]");
    expect(card?.textContent).toContain("Đã sửa");
    expect(card?.textContent).toContain("60 câu");
    act(() => { card?.click(); });
    await flush();
    const lesson = host.querySelector("[data-testid=career-lesson-hoa-don]");
    expect(lesson?.textContent).toContain("1 từ · 60 câu · 0 thoại");
    act(() => { [...host.querySelectorAll<HTMLButtonElement>("[role=radio]")].find((b) => b.textContent === "Mẫu câu")?.click(); });
    expect(lesson?.querySelectorAll("tbody tr")).toHaveLength(50);
    expect(host.querySelector("[data-testid=career-reset]")).not.toBeNull();
  });

  it("lists file problems by sheet and row without an Apply button", async () => {
    previewBody = { doc: null, problems: [{ sheet: "Từ vựng", row: 7, reason: "required", detail: "Pinyin" }], isNew: false, before: null, after: null, lessons: { added: [], removed: [], changed: [] } };
    act(() => { root.render(createElement(CareerImport, { onApplied: vi.fn() })); });
    pickFile();
    await flush();
    const cells = [...host.querySelectorAll("[data-testid=career-problems] td")].map((td) => td.textContent);
    expect(cells).toEqual(["Từ vựng", "7", "Ô bắt buộc đang trống · Pinyin"]);
    expect(host.querySelector("[data-testid=career-apply]")).toBeNull();
  });

  it("shows before → after counts and applies the same file", async () => {
    previewBody = { doc: { meta: META, pack: PACK }, problems: [], isNew: false, before: { ...COUNTS, phrases: 59 }, after: COUNTS, lessons: { added: [], removed: [], changed: ["Hoá đơn & thuế"] } };
    const applied = vi.fn();
    act(() => { root.render(createElement(CareerImport, { onApplied: applied })); });
    pickFile();
    await flush();
    expect(host.querySelector("[data-testid=career-preview]")?.textContent).toContain("trước: 59");
    act(() => { host.querySelector<HTMLButtonElement>("[data-testid=career-apply]")?.click(); });
    await flush();
    const sent = calls.filter((c) => c.url.includes("/import/")).map((c) => c.body);
    expect(sent[1]).toBe(sent[0]);
    expect(applied).toHaveBeenCalledWith("ke-toan");
  });
});
