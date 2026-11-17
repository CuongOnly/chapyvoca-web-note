// @purpose Thẻ "Người dùng & phiên": ô số liệu đúng số, bảng người đăng ký chỉ có email đã che + chữ "Đang trực tuyến" (không chỉ màu), lịch sử phiên có thời lượng và lọc theo trạng thái.
// @standards CC-13, TS-03 (dữ liệu giả), SEC-01, rule 8
// @change openspec/changes/add-admin-activity
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ActivityPage } from "../src/activity/activity-page";

let host: HTMLElement;
let root: Root;
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
const flush = async () => { for (let i = 0; i < 6; i += 1) await act(() => Promise.resolve()); };
const AT = "2026-11-14T01:00:00.000Z";
const STATS = { online: 1, users: 3, learners: 2, newToday: 1, new7d: 2, sessionsToday: 4 };
const USERS = { users: [
  { key: "u-1", free: true, accessLastDay: null, name: "Bạn Mây", maskedEmail: "m***@example.test", role: "learner", hskLevel: "3", persona: "student", createdAt: AT, google: true, lastSeenAt: AT, sessions: 2, online: true },
  { key: "u-2", free: false, accessLastDay: "2027-02-16", name: "Bạn Gió", maskedEmail: "g***@example.test", role: "learner", hskLevel: null, persona: null, createdAt: AT, google: true, lastSeenAt: null, sessions: 0, online: false },
] };
const SESSIONS = { sessions: [
  { id: 2, name: "Bạn Mây", role: "learner", method: "google", startedAt: AT, endedAt: null, lastSeenAt: AT, seconds: 3900, state: "online" },
  { id: 1, name: "Bạn Gió", role: "learner", method: "google", startedAt: AT, endedAt: AT, lastSeenAt: AT, seconds: 42, state: "signout" },
] };

beforeEach(() => {
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div"); document.body.append(host); root = createRoot(host);
  vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(json(url.endsWith("/activity") ? STATS : url.endsWith("/users") ? USERS : SESSIONS))));
});
afterEach(() => { act(() => { root.unmount(); }); host.remove(); vi.unstubAllGlobals(); });

const click = (label: RegExp) => { act(() => { [...host.querySelectorAll("button")].find((b) => label.test(b.textContent))?.click(); }); };

describe("admin activity tab", () => {
  it("shows the counters and registered users with masked emails", async () => {
    act(() => { root.render(createElement(ActivityPage)); });
    await flush();
    const tiles = [...host.querySelectorAll(".ad-tile strong")].map((e) => e.textContent);
    expect(tiles).toEqual(["1", "3", "2", "1", "2", "4"]);
    const text = host.textContent;
    expect(text).toContain("m***@example.test");
    expect(text).not.toMatch(/[a-z]{2,}@example/u);
    expect(host.querySelector(".ad-live")?.textContent).toMatch(/trực tuyến|Online/u);
    expect(text).toContain("HSK 3");
  });

  it("lists sign-in history with durations and filters by state", async () => {
    act(() => { root.render(createElement(ActivityPage)); });
    await flush();
    click(/Lịch sử đăng nhập|Sign-in history/u);
    expect(host.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(host.textContent).toMatch(/1 giờ 5 phút|1 h 5 min/u);
    expect(host.textContent).toMatch(/42 giây|42 s/u);
    click(/^(Đã đăng xuất|Signed out)$/u);
    expect(host.querySelectorAll("tbody tr")).toHaveLength(1);
  });
});
