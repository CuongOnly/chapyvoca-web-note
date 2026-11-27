/**
 * @file 05-source/frontend/app-classroom/test/corner-progress-shared.dom.test.ts
 * @purpose Kiểm thử fix-unlock-gate (review hiệu năng): nhiều nơi cùng gọi useCornerProgress chỉ đọc IndexedDB MỘT lượt (3 loại) mỗi lần mở và mỗi sự kiện tiến độ; người cuối rời thì gỡ nghe
 * @exports -
 * @reuses react, react-dom/client, vitest, routes/learn/corner-progress
 * @standards ALG-10 (đếm một lần), PERF §3
 * @change openspec/changes/fix-unlock-gate
 */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

const progressOf = vi.fn(() => Promise.resolve(new Map()));
vi.mock("../src/app/learner", () => ({ learner: () => ({ progressOf }) }));
vi.mock("../src/app/answers", () => ({ PROGRESS_EVENT: "cp-progress-test" }));

import { useCornerProgress } from "../src/routes/learn/corner-progress";

/** Một nơi đọc tiến độ. */
function Reader() {
  return createElement("i", null, useCornerProgress() ? "ready" : "wait");
}

describe("useCornerProgress shared store", () => {
  it("reads the three kinds once for many readers, once per progress event, and stops after the last reader leaves", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => { root.render(createElement("div", null, createElement(Reader), createElement(Reader), createElement(Reader), createElement(Reader))); await Promise.resolve(); });
    expect(progressOf).toHaveBeenCalledTimes(3);
    expect(host.textContent).toBe("readyreadyreadyready");

    await act(async () => { dispatchEvent(new Event("cp-progress-test")); await Promise.resolve(); });
    expect(progressOf).toHaveBeenCalledTimes(6);

    await act(async () => { root.unmount(); await Promise.resolve(); });
    dispatchEvent(new Event("cp-progress-test"));
    expect(progressOf).toHaveBeenCalledTimes(6);
  });
});
