/**
 * @file 05-source/frontend/app-classroom/test/roadmap-and-nav.dom.test.ts
 * @purpose Kiểm thử thứ tự menu đầu trang (Trang chủ → Góc học tập → Luyện dịch → Khu trò chơi → Ôn tập → Thi đua), route /lo-trinh với 2 tab HSK & Giao tiếp, và hộp đánh giá bắt buộc ẩn nút đóng khi mở tự động sau bài học đầu tiên
 * @exports -
 * @reuses react, react-dom/client, vitest, routes/site/site-nav, app/router, routes/roadmap/roadmap-page, features/delight/rating-dialog
 * @standards CC-13, UX-01
 * @change openspec/changes/upgrade-learning-ux-and-roadmap
 */
import { act, createElement, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/app/shell-context", () => ({ useT: () => (k: string) => k }));
vi.mock("../src/routes/shared/zone-t", () => ({ useZoneT: () => (k: string) => k }));
vi.mock("../src/app/account", () => ({ useAccount: () => ({ kind: "learner", googleName: "Lan", googleImage: null, googleLinked: true, profile: null }), usePreferredLevel: () => "1" }));
vi.mock("../src/routes/site/site-layout", () => ({ SiteLayout: ({ children }: { readonly children: ReactNode }) => createElement("main", null, children) }));
vi.mock("../src/routes/site/site-link", () => ({ SiteLink: ({ href, children, className }: { readonly href: string; readonly children: ReactNode; readonly className?: string }) => createElement("a", { href, className }, children) }));
vi.mock("../src/routes/learn/corner-progress", () => ({ useCornerProgress: () => null }));
vi.mock("../src/routes/shared/zh-store", () => ({ useLoad: () => ({ state: "loading" }), zhPacks: () => ({ manifest: () => Promise.resolve(null) }) }));
vi.mock("../src/routes/shared/level-gate", () => ({
  levelPercent: () => 0,
  useLevelGate: () => ({ need: 70, reachable: (l: string) => ["1", "2", "3"].includes(l), before: (l: string) => (l === "4" ? { level: "3", done: 20 } : null) }),
}));
vi.mock("../src/features/delight/prefs", () => ({ delightPrefs: () => ({ get: () => Promise.resolve(null), set: () => Promise.resolve() }) }));

import { routeOf } from "../src/app/router";
import { NAV_MAIN } from "../src/routes/site/site-nav";
import { RoadmapPage } from "../src/routes/roadmap/roadmap-page";
import { RatingDialog } from "../src/features/delight/rating-dialog";

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("Header nav order & roadmap route", () => {
  it("orders NAV_MAIN as Trang chủ → Góc học tập → Luyện dịch → Khu trò chơi → Ôn tập → Thi đua", () => {
    expect(NAV_MAIN.map((i) => i.href)).toEqual(["/", "/hoc", "/luyen-dich", "/tro-choi", "/on-tap", "/thi-dua"]);
    expect(routeOf("/lo-trinh")).toBe("roadmap");
  });
});

describe("RoadmapPage", () => {
  it("renders HSK track by default and switches to Communication track", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(createElement(RoadmapPage)); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='roadmap-hsk']")).not.toBeNull();
    expect(host.querySelector("[data-testid='roadmap-hsk-1']")).not.toBeNull();
    expect(host.querySelector("[data-testid='roadmap-hsk-7-9']")).not.toBeNull();

    const commTab = host.querySelector<HTMLButtonElement>("[data-testid='roadmap-tab-comm']");
    await act(async () => { commTab?.click(); await Promise.resolve(); });
    expect(host.querySelector("[data-testid='roadmap-comm']")).not.toBeNull();
    expect(host.querySelector("[data-testid='roadmap-comm-5']")).not.toBeNull();
    root.unmount();
  });
});

describe("RatingDialog mandatory first-lesson mode", () => {
  it("hides close button and shows required hint when auto-triggered (manual=false)", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => {
      root.render(createElement(RatingDialog, { context: "section:topic-doi-song", manual: false, onClose: vi.fn() }));
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(host.querySelector("[data-testid='rating-dialog']")).not.toBeNull();
    expect(host.querySelector("[data-testid='rate-close']")).toBeNull();
    expect(host.querySelector("[data-testid='rate-required-hint']")).not.toBeNull();
    root.unmount();
  });
});
