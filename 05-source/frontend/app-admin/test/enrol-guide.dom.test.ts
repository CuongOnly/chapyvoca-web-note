/**
 * @file 05-source/frontend/app-admin/test/enrol-guide.dom.test.ts
 * @purpose Bước ghi danh xác thực hai lớp có hướng dẫn: nhắc chỗ lấy mã ghi danh; sau khi tạo khoá → 5 bước đánh số, khoá chia nhóm 4 ký tự, nút sao chép chép khoá LIỀN (không dấu cách) và báo "Đã sao chép", ô mã 6 số ngay dưới
 * @exports -
 * @reuses sign-in/steps (EnrolStep, groupKey)
 * @standards CC-13 (khoá giả, không phải khoá thật)
 * @change openspec/changes/add-admin-enrol-guide
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EnrolStep, groupKey } from "../src/sign-in/steps";

const FAKE = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP"; // khoá mẫu công khai trong tài liệu TOTP
const URI = `otpauth://totp/ChapyVoca:test%40example.com?secret=${FAKE}&issuer=ChapyVoca&digits=6&period=30`;
let host: HTMLElement;
let root: Root;
const flush = async (): Promise<void> => { for (let i = 0; i < 5; i += 1) await act(() => Promise.resolve()); };

beforeEach(() => { host = document.createElement("div"); document.body.append(host); root = createRoot(host); });
afterEach(() => { act(() => { root.unmount(); }); host.remove(); vi.unstubAllGlobals(); });

describe("Two-step enrolment guide", () => {
  it("explains where the code comes from, then shows numbered steps, a grouped key with copy, and the 6-digit box", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    act(() => { root.render(createElement(EnrolStep, { busy: false, onEnrol: () => Promise.resolve(URI), onCode: vi.fn() })); });
    expect(host.textContent).toContain("admin:bootstrap");
    const input = host.querySelector<HTMLInputElement>("input[name=enrol]");
    if (!input) throw new Error("no enrol input");
    input.value = "ABCD-EFGH-JKLM";
    act(() => { host.querySelector("form")?.requestSubmit(); });
    await flush();
    expect(host.querySelectorAll(".ad-steps li")).toHaveLength(5);
    expect(host.querySelector("[data-testid=enrol-secret]")?.textContent).toBe(groupKey(FAKE));
    act(() => { host.querySelector<HTMLButtonElement>("[data-testid=enrol-copy]")?.click(); });
    await flush();
    expect(writeText).toHaveBeenCalledWith(FAKE);
    expect(host.querySelector("[data-testid=enrol-copy]")?.textContent).toContain("✓");
    expect(host.querySelector("input[name=code]")).not.toBeNull();
  });

  it("groups the key in fours for reading", () => {
    expect(groupKey("ABCDEFGHIJ")).toBe("ABCD EFGH IJ");
  });
});
