/**
 * @file 05-source/frontend/app-classroom/test/level-progression-gate.dom.test.ts
 * @purpose Kiểm thử DOM cho cổng tiến độ HSK & bắt buộc chọn trình độ khi đăng ký: ProfileForm bắt chọn trình độ trước khi lưu; LockBanner ẩn mua gói khi cấp chưa đạt 70% và chỉ hiện khi đã mở được cấp đó
 * @exports -
 * @reuses react, react-dom/client, vitest, routes/account/profile-form, routes/shared/lock-banner
 * @standards CC-13, SEC-04, UX-01
 * @change openspec/changes/configure-level-progression-gate
 */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const saveMock = vi.fn<() => Promise<boolean>>(() => Promise.resolve(true));
let mockReachable = false;

vi.mock("../src/app/shell-context", () => ({ useT: () => (k: string) => k }));
vi.mock("../src/app/site-settings-context", () => ({
  useSiteSettings: () => ({ "learning.requireLevelOnSignup": true, "learning.progressGateEnabled": true, "learning.unlockPercent": 70 }),
}));
vi.mock("../src/app/account", () => ({ saveProfile: () => saveMock() }));
vi.mock("../src/routes/shared/pack-unlock", () => ({ useUnlocked: () => false }));
vi.mock("../src/routes/shared/level-gate", () => ({
  useLevelGate: () => ({ need: 70, reachable: () => mockReachable, before: () => ({ level: "4", done: 30 }) }),
}));
vi.mock("../src/routes/shared/zone-t", () => ({ useZoneT: () => (k: string) => k }));

import { ProfileForm } from "../src/routes/account/profile-form";
import { LockBanner } from "../src/routes/shared/lock-banner";

afterEach(() => {
  document.body.replaceChildren();
  saveMock.mockClear();
  mockReachable = false;
});

describe("ProfileForm mandatory level on signup", () => {
  it("blocks submit until learner picks their current HSK level", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const onDone = vi.fn();
    await act(async () => {
      root.render(createElement(ProfileForm, { initial: null, googleName: "Minh Anh", onDone }));
      await Promise.resolve();
    });
    const form = host.querySelector<HTMLFormElement>("[data-testid='profile-form']");
    await act(async () => { form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); await Promise.resolve(); });
    expect(saveMock).not.toHaveBeenCalled();
    expect(host.querySelector("[data-testid='profile-level-error']")?.textContent).toBe("account.levelError");

    const hsk3 = host.querySelector<HTMLButtonElement>("[data-testid='level-3']");
    await act(async () => { hsk3?.click(); await Promise.resolve(); });
    await act(async () => { form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); await Promise.resolve(); });
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledTimes(1);
    root.unmount();
  });
});

describe("LockBanner respects progression gate", () => {
  it("hides buy-package banner when level is locked by 70% progression gate and shows it once reachable", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    mockReachable = false;
    await act(async () => { root.render(createElement(LockBanner, { level: "5" })); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='lock-banner']")).toBeNull();

    mockReachable = true;
    await act(async () => { root.render(createElement(LockBanner, { level: "4" })); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='lock-banner']")).not.toBeNull();
    root.unmount();
  });
});
