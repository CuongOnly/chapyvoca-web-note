// @purpose Spec zh-games đầu-cuối trên bản build thật: mỗi trò (ghép thẻ, đua xe, xếp pinyin, bong bóng, nghe chọn chữ) chơi được tới kết quả, XP chỉ cộng và hiện ở thẻ học viên, câu trả lời trong trò chơi ghi vào trí nhớ SRS (zh-games-plus), rời trang/đổi trò dọn sạch sân; bố cục 360 không tràn, chạm ≥ 48 px.
// @standards ADR-0015, rule 4, rule 6, MOB-01..05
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

const start = async (game: string, width = 1280): Promise<Page> => {
  const page = await browser.newPage({ viewport: { width, height: 860 }, reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(`${site.url}/tro-choi?game=${game}`);
  await page.getByTestId("arcade-play").click();
  await page.getByTestId("arcade-stage").waitFor({ timeout: 10_000 });
  return page;
};

/** Ghép thẻ: thử lần lượt từng cặp chỉ số (thẻ đã ghép bị bỏ qua) — luật đã quyết định trước, test chỉ bấm. */
async function playMatch(page: Page): Promise<void> {
  const cards = page.getByTestId("match-card");
  const total = await cards.count();
  for (let i = 0; i < total; i += 1) {
    for (let j = i + 1; j < total; j += 1) {
      if ((await page.getByTestId("arcade-done").count()) > 0) return;
      if (await cards.nth(i).evaluate((el) => el.classList.contains("is-matched"))) break;
      if (await cards.nth(j).evaluate((el) => el.classList.contains("is-matched"))) continue;
      await cards.nth(i).click();
      await cards.nth(j).click();
      await page.waitForTimeout(850);
    }
  }
}

/** Số dòng tiến độ từ vựng trong IndexedDB của người học. */
const vocabProgress = (page: Page): Promise<number> => page.evaluate(() => new Promise<number>((resolve) => {
  const req = indexedDB.open("classplay-learner");
  req.onsuccess = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains("progress")) { db.close(); resolve(0); return; }
    const all = db.transaction("progress").objectStore("progress").getAll();
    all.onsuccess = () => { db.close(); resolve(all.result.filter((r: { kind?: string }) => r.kind === "vocab").length); };
  };
  req.onerror = () => { resolve(-1); };
}));

describe("Word games", () => {
  it("race: answer all 10 right → +50 XP shown in the learner chip", async () => {
    const page = await start("race");
    for (let i = 0; i < 10; i += 1) { await page.getByTestId("race-right").click(); await page.waitForTimeout(950); }
    await page.getByTestId("arcade-done").waitFor();
    expect(await page.getByTestId("arcade-done").textContent()).toContain("50 XP");
    await expect.poll(async () => page.locator(".sh-learner").getAttribute("aria-label"), { timeout: 5000 }).toContain("50 XP");
    await page.close();
  });

  it("match: all pairs end the game", async () => {
    const page = await start("match");
    await playMatch(page);
    await page.getByTestId("arcade-done").waitFor({ timeout: 5000 });
    await page.close();
  }, 150_000);

  it("pinyin: rounds can be played to the end (wrong orders cost nothing)", async () => {
    const page = await start("pinyin");
    for (let guard = 0; guard < 60 && (await page.getByTestId("arcade-done").count()) === 0; guard += 1) {
      const chip = page.locator('[data-testid="pinyin-chip"]:not([disabled])').first();
      if (await chip.count()) await chip.click(); else await page.waitForTimeout(400);
    }
    await page.getByTestId("arcade-done").waitFor({ timeout: 5000 });
    expect(await page.getByTestId("arcade-done").textContent()).toMatch(/\d+\/\d+/);
    await page.close();
  });

  it("bubbles: tapping right answers scores, leaving the page cleans the stage", async () => {
    const page = await start("bubbles");
    for (let i = 0; i < 3; i += 1) { await page.getByTestId("bubble-right").click(); await page.waitForTimeout(300); }
    expect(await page.locator(".za-clock").textContent()).toContain("✓ 3");
    await page.locator(".sh-link", { hasText: "Trang chủ" }).click();
    await page.getByTestId("landing-ready").waitFor();
    expect(await page.locator(".za-stage, .za-bubble").count()).toBe(0);
    await page.close();
  });

  it("listen: pick the heard character 10 times → +50 XP; every answer is saved to SRS memory", async () => {
    const page = await start("listen");
    for (let i = 0; i < 10; i += 1) { await page.getByTestId("listen-right").click(); await page.waitForTimeout(1450); }
    await page.getByTestId("arcade-done").waitFor();
    expect(await page.getByTestId("arcade-done").textContent()).toContain("50 XP");
    await expect.poll(() => vocabProgress(page), { timeout: 5000 }).toBe(10);
    await page.close();
  }, 60_000);

  it("phone layout of the listening game has no overflow", async () => {
    const page = await start("listen", 360);
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });

  it("phone layout of a running game has no overflow", async () => {
    const page = await start("race", 360);
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});
