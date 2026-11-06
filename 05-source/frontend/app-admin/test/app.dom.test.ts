// @purpose Vỏ console quản trị: 401 → màn đăng nhập, 403 → "không có quyền", 200 → các thẻ; đăng nhập TOTP gọi đúng đường /api/auth và không lưu gì vào localStorage/sessionStorage.
// @standards CC-13, SEC-01, spec admin-console, spec accounts "Token never reaches page storage"
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/app";

let host: HTMLElement;
let root: Root;
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const flush = async () => { for (let i = 0; i < 5; i += 1) await act(() => Promise.resolve()); };

beforeEach(() => { Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true); host = document.createElement("div"); document.body.append(host); root = createRoot(host); });
afterEach(() => { act(() => { root.unmount(); }); host.remove(); vi.unstubAllGlobals(); });

describe("admin app shell", () => {
  it("shows sign-in on 401 and the not-allowed notice on 403", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(json(401, { errorKey: "error.auth.required", correlationId: "c" }))));
    act(() => { root.render(createElement(App)); });
    await flush();
    expect(host.querySelector("input[name=email]")).not.toBeNull();
    act(() => { root.unmount(); });
    root = createRoot(host);
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(json(403, { errorKey: "error.forbidden", correlationId: "c" }))));
    act(() => { root.render(createElement(App)); });
    await flush();
    expect(host.querySelector(".ad-center")?.textContent).toMatch(/quyền|cannot/);
  });

  it("password then TOTP opens the console without touching web storage", async () => {
    const calls: string[] = [];
    let signedIn = false;
    vi.stubGlobal("fetch", vi.fn((url: string) => {
      calls.push(url);
      if (url.endsWith("/sign-in/email")) return Promise.resolve(json(200, { twoFactorRedirect: true }));
      if (url.endsWith("/verify-totp")) { signedIn = true; return Promise.resolve(json(200, { user: {} })); }
      return Promise.resolve(signedIn ? json(200, { settings: [] }) : json(401, { errorKey: "error.auth.required", correlationId: "c" }));
    }));
    act(() => { root.render(createElement(App)); });
    await flush();
    const set = (name: string, v: string) => { const i = host.querySelector<HTMLInputElement>(`input[name=${name}]`); if (i) i.value = v; };
    set("email", "adm@example.test"); set("password", "mat-khau-thu-nghiem-01");
    act(() => { host.querySelector("form")?.requestSubmit(); });
    await flush();
    set("code", "123456");
    act(() => { host.querySelector("form")?.requestSubmit(); });
    await flush();
    expect(calls).toEqual(expect.arrayContaining(["/api/auth/sign-in/email", "/api/auth/two-factor/verify-totp"]));
    expect(host.querySelector(".ad-tabs")).not.toBeNull();
    expect([localStorage.length, sessionStorage.length]).toEqual([0, 0]);
  });
});
