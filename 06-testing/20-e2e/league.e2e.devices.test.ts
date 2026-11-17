// @purpose Spec add-learner-league đầu-cuối trên bản build thật (API giả lập bằng page.route): bảng thi đua có bục 3 người + tên ẩn thành "Bạn học ẩn danh" + hạng của tôi; khách thấy lời mời đăng nhập; chơi đua xe khi đã đăng nhập → XP được gửi lên tài khoản (sync-learner-xp) đúng loại + số XP; bố cục 360 không tràn
// @standards ADR-0017, rule 6, MOB-01..05
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer } from "../50-devices/serve-dist";
import { servePacks } from "../50-devices/fake-packs";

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

const ROWS = [["Lan Anh", 420], [null, 380], ["Minh Khoa", 300], ["Thu Hà", 250]].map(([name, xp], i) => ({ rank: i + 1, name, level: "3", persona: "student", xp, sections: 1, me: false }));
const PROFILE = { displayName: "Nguyễn Thử", hskLevel: "3", persona: "worker", goal: "talk", dailyMinutes: 15, hideName: false };

/** Trang có API giả: `signedIn` = học viên đã có hồ sơ; trả danh sách thân POST /api/learner/xp đã nhận. */
async function page(width: number, signedIn: boolean): Promise<{ readonly p: Page; readonly sent: unknown[] }> {
  const p = await browser.newPage({ viewport: { width, height: 860 }, reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768 });
  const sent: unknown[] = [];
  await servePacks(p, false); // hồ sơ HSK 3 chưa mua gói → trò chơi dùng bản xem trước do máy chủ phục vụ
  await p.route("**/api/public/league**", (r) => r.fulfill({ json: { rows: ROWS, total: 4 } }));
  await p.route("**/api/learner/league**", (r) => r.fulfill({ json: { rank: 5, xp: 90, sections: 0, total: 9 } }));
  await p.route("**/api/learner/profile", (r) => (signedIn ? r.fulfill({ json: { googleName: "Nguyễn Thử", profile: PROFILE } }) : r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "x" } })));
  await p.route("**/api/learner/xp", async (r) => { sent.push(JSON.parse(r.request().postData() ?? "null")); await r.fulfill({ json: { added: 50 } }); });
  return { p, sent };
}

describe("Learning league", () => {
  it("shows the podium, hidden names as anonymous, and my rank", async () => {
    const { p } = await page(1280, true);
    await p.goto(`${site.url}/thi-dua`);
    await p.getByTestId("league-board").waitFor();
    expect(await p.locator(".lg-step").count()).toBe(3);
    expect(await p.getByTestId("league-board").textContent()).toContain("Bạn học ẩn danh");
    expect(await p.getByTestId("league-me").textContent()).toContain("hạng 5/9");
    await p.close();
  });

  it("guests are invited to sign in; the page fits 360 px", async () => {
    const { p } = await page(360, false);
    await p.goto(`${site.url}/thi-dua`);
    await p.getByTestId("league-board").waitFor();
    expect(await p.locator(".lg-me--guest").count()).toBe(1);
    expect(await layoutProblems(p)).toEqual([]);
    await p.close();
  });

  it("XP earned in a game is sent to the account", async () => {
    const { p, sent } = await page(1280, true);
    await p.goto(`${site.url}/tro-choi?game=race`);
    await p.getByTestId("arcade-play").click();
    await p.getByTestId("arcade-stage").waitFor({ timeout: 10_000 });
    for (let i = 0; i < 10; i += 1) { await p.getByTestId("race-right").click(); await p.waitForTimeout(950); }
    await p.getByTestId("arcade-done").waitFor();
    await expect.poll(() => JSON.stringify(sent), { timeout: 8000 }).toMatch(/"kind":"game","xp":50/u);
    await p.close();
  }, 60_000);
});
