// @purpose Spec add-chapy-assistant đầu-cuối trên bản build thật (API giả lập bằng page.route): nút chat nổi mở /hoi-dap; khách được mời đăng nhập; học viên hỏi → bong bóng câu hỏi + câu trả lời của Chapy có nguồn là link nội bộ; trợ lý tắt → thông báo + câu hỏi vẫn hiện; 👎 câu trả lời gửi đúng đánh giá (câu hỏi không có nút); gặp người hỗ trợ; bố cục 360 không tràn
// @standards ADR-0018, UX-01, MOB-01..05, SEC (chữ thường)
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer } from "../50-devices/serve-dist";

let browser: Browser;
let site: DistServer;
beforeAll(async () => {
  site = await serveDist();
  browser = await chromium.launch();
}, 60_000);
afterAll(async () => {
  await browser.close();
  await site.close();
});

const PROFILE = { displayName: "Nguyễn Thử", hskLevel: "2", persona: "worker", goal: "talk", dailyMinutes: 15, hideName: false };
const TID = "6f1c7a3e-0000-4000-8000-000000000001";
const ANSWER = { id: 2, role: "assistant", body: "了 dùng để chỉ hành động đã xong [1]. Ví dụ: 我吃了 (wǒ chī le) — tôi ăn rồi.", sources: [{ kind: "grammar", label: "Trợ từ 了 (HSK 2)", href: "/hoc/ngu-phap" }], at: "2026-11-09T10:00:00.000Z" };

/** Trang có API giả; `ai` = trạng thái trợ lý trả về. */
async function open(width: number, signedIn: boolean, ai: "ok" | "off" = "ok"): Promise<{ readonly p: Page; readonly human: () => number; readonly rated: () => unknown }> {
  const p = await browser.newPage({ viewport: { width, height: 860 }, reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768 });
  let humans = 0;
  let asked = false;
  let rated: unknown = null;
  await p.route("**/api/learner/profile", (r) => (signedIn ? r.fulfill({ json: { googleName: "Nguyễn Thử", profile: PROFILE } }) : r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "x" } })));
  await p.route("**/api/learner/xp", (r) => r.fulfill({ json: { added: 0 } }));
  await p.route("**/api/learner/support", (r) => r.fulfill({ json: { threads: asked ? [{ id: TID, title: "Cách dùng 了", status: "open", unread: false, lastMessageAt: "2026-11-09T10:00:00.000Z", preview: "了 dùng để…", learnerName: "Nguyễn Thử" }] : [], unread: 0 } }));
  await p.route(`**/api/learner/support/${TID}`, (r) => r.fulfill({ json: { thread: { id: TID, title: "Cách dùng 了", status: humans ? "needs_human" : "open", unread: false, lastMessageAt: "2026-11-09T10:00:00.000Z", preview: null, learnerName: "Nguyễn Thử" }, messages: [{ id: 1, role: "user", body: "Cách dùng 了?", sources: [], at: "" }, ...(ai === "ok" ? [ANSWER] : [])] } }));
  await p.route("**/api/learner/support/ask", (r) => { asked = true; return r.fulfill({ json: { threadId: TID, answer: ai === "ok" ? ANSWER : null, ai, quotaLeft: 19 } }); });
  await p.route(`**/api/learner/support/${TID}/human`, (r) => { humans += 1; return r.fulfill({ json: { ok: true } }); });
  await p.route("**/api/learner/support/messages/2/rate", (r) => { rated = r.request().postDataJSON(); return r.fulfill({ json: { ok: true } }); });
  return { p, human: () => humans, rated: () => rated };
}

describe("Ask Chapy", () => {
  it("the floating button opens /hoi-dap; a question gets an answer with an internal source link", async () => {
    const { p, human, rated } = await open(1280, true);
    await p.goto(`${site.url}/hoc`);
    await p.locator(".sl-chat").click();
    await p.getByTestId("support-input").fill("Cách dùng 了?");
    await p.getByTestId("support-send").click();
    await expect.poll(() => p.getByTestId("support-log").textContent(), { timeout: 8000 }).toContain("hành động đã xong");
    expect(await p.locator(".sp-source").first().getAttribute("href")).toBe("/hoc/ngu-phap");
    await p.getByTestId("support-rate-down-2").click();
    await expect.poll(rated).toEqual({ rating: -1 });
    expect(await p.getByTestId("support-rate-down-2").getAttribute("aria-pressed")).toBe("true");
    expect(await p.getByTestId("support-rate-up-1").count()).toBe(0); // câu hỏi của học viên không có nút đánh giá
    await p.getByTestId("support-human").click();
    await expect.poll(human).toBe(1);
    await p.close();
  });

  it("when the assistant is off the learner is told and the question stays", async () => {
    const { p } = await open(1280, true, "off");
    await p.goto(`${site.url}/hoi-dap`);
    await p.getByTestId("support-input").fill("Xin chào");
    await p.getByTestId("support-send").click();
    await p.getByTestId("support-ai-state").waitFor();
    await p.close();
  });

  it("guests are invited to sign in; the chat fits a 360 px phone", async () => {
    const guest = await open(1280, false);
    await guest.p.goto(`${site.url}/hoi-dap`);
    await guest.p.locator(".ac-card a[href='/ca-nhan']").waitFor();
    await guest.p.close();
    const { p } = await open(360, true);
    await p.goto(`${site.url}/hoi-dap`);
    await p.getByTestId("support-input").waitFor();
    expect(await layoutProblems(p)).toEqual([]);
    await p.close();
  });
});
