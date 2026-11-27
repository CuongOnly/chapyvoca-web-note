/**
 * @file 05-source/frontend/app-classroom/test/pack-unlock-paid.dom.test.ts
 * @purpose Kiểm thử fix-unlock-gate: "chưa mở bán gói" (máy chủ trả unlocked = true cho mọi người) KHÔNG được bỏ qua khoá tiến độ; chỉ gói còn hạn (active) hoặc tài khoản miễn phí (free) mới bỏ qua
 * @exports -
 * @reuses react, react-dom/client, vitest, routes/shared/pack-unlock
 * @standards SEC-04, CC-13
 * @change openspec/changes/fix-unlock-gate
 */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

let reply = { unlocked: true, active: false, free: false };

vi.mock("../src/app/account", () => ({ useAccount: () => ({ kind: "learner", googleName: "Hoc Vien A" }) }));
vi.mock("../src/app/sale-open", () => ({ useSaleOpen: () => false }));
vi.mock("../src/app/api-zone", () => ({ getMyAccess: () => Promise.resolve({ ok: true, value: reply }) }));

import { refreshUnlock, useHasPaidPlan, useUnlocked } from "../src/routes/shared/pack-unlock";

/** Vẽ hai cờ ra chữ để đọc lại. */
function Probe() {
  return createElement("p", { "data-testid": "probe" }, `${String(useHasPaidPlan())}/${String(useUnlocked())}`);
}

describe("pack-unlock paid bypass", () => {
  it("does not treat the pre-sale free period as a paid plan, but does treat active or free accounts as paid", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(createElement(Probe)); await refreshUnlock("Hoc Vien A"); });
    expect(host.textContent).toBe("false/true");

    reply = { unlocked: true, active: true, free: false };
    await act(async () => { await refreshUnlock("Hoc Vien A"); });
    expect(host.textContent).toBe("true/true");

    reply = { unlocked: true, active: false, free: true };
    await act(async () => { await refreshUnlock("Hoc Vien A"); });
    expect(host.textContent).toBe("true/true");
    root.unmount();
  });
});
