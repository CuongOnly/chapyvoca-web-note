// @purpose Spec zh-learning (+ zh-learning-plus: luyện nói, tra từ, ôn mẫu câu) đầu-cuối trên bản build thật: Góc học tập (tổng quan → Lượng từ → tìm "ben" ra 本 → thẻ chi tiết có ví dụ → đánh sao), Ôn tập 10 thẻ (lật, Nhớ rồi → +100 XP, tổng kết), Lịch học (thêm, tick → +5 XP); nhóm chủ đề HSK + ghi chú HSK 3.0 (add-hsk-topic-groups); bố cục 360/1280 không tràn, chạm ≥ 48 px.
// @standards ADR-0015, UX-01, MOB-01..05, rule 6
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer } from "../50-devices/serve-dist";
import { openSales } from "../50-devices/open-sales";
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

const open = async (path: string, width = 1280, height = 800): Promise<Page> => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768 });
  await servePacks(page, true); // HSK 3+ do máy chủ phục vụ (add-paywall): học viên đã mở khoá
  await page.goto(`${site.url}${path}`);
  return page;
};

const openHsk6WithFailedContent = async (entitled: boolean): Promise<Page> => {
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await openSales(page); // luồng đang bán gói
  page.setDefaultTimeout(4_000);
  page.setDefaultNavigationTimeout(10_000);
  await servePacks(page, entitled);
  await page.route("**/api/learner/profile", (r) => r.fulfill({ json: { googleName: "Nguyễn Thử", googleImage: null, googleLinked: true, profile: { displayName: "Nguyễn Thử", hskLevel: "6", persona: "worker", goal: "talk", dailyMinutes: 15, hideName: false } } }));
  await page.route("**/api/billing/access", (r) => r.fulfill({ json: { active: entitled, free: false, unlocked: entitled, firstPurchase: !entitled, lastDay: entitled ? "2026-12-31" : null, daysLeft: entitled ? 44 : 0, periods: [] } }));
  await page.route("**/api/learn/packs/**", (r) => r.abort("failed"));
  await page.goto(`${site.url}/`, { waitUntil: "domcontentloaded", timeout: 10_000 });
  await page.getByTestId("study-board").waitFor({ state: "visible", timeout: 4_000 });
  await page.getByTestId("board-tab-business").click({ timeout: 4_000 });
  return page;
};

describe("Chinese learning zone", () => {
  it("home study board explains locked HSK 6 after a content load failure and links to plans", async () => {
    const page = await openHsk6WithFailedContent(false);
    const loadFailure = page.getByText(/chưa lấy được bài học/i);
    await loadFailure.waitFor({ state: "visible", timeout: 4_000 });
    expect(await loadFailure.textContent()).not.toMatch(/kiểm tra mạng|mất kết nối|lỗi mạng|do mạng/i);
    const lockHelp = page.getByTestId("lock-help");
    await lockHelp.waitFor({ state: "visible", timeout: 4_000 });
    expect(await lockHelp.textContent()).toMatch(/HSK 6/);
    expect(await lockHelp.textContent()).toMatch(/đang khoá/i); // lời Chapy (add-launch-access)
    await page.getByTestId("lock-help-go").click({ timeout: 4_000 });
    await page.waitForURL("**/mua-goi");
    await page.close();
  }, 30_000);

  it("entitled learner sees an HSK 6 load failure without an unlock purchase prompt", async () => {
    const page = await openHsk6WithFailedContent(true);
    const loadFailure = page.getByText(/chưa lấy được bài học/i);
    await loadFailure.waitFor({ state: "visible", timeout: 15_000 });
    expect(await loadFailure.textContent()).not.toMatch(/kiểm tra mạng|mất kết nối|lỗi mạng|do mạng/i);
    expect(await page.getByTestId("lock-help").count()).toBe(0);
    await page.close();
  }, 30_000);

  it("browse a deck, search without tones, open a card, star it", async () => {
    const page = await open("/hoc");
    await page.getByTestId("learn-ready").waitFor();
    await page.locator(".ln-corner", { hasText: "Lượng từ" }).click();
    await page.getByTestId("word-row").first().waitFor({ timeout: 10_000 });
    await page.getByTestId("learn-search").fill("ben");
    await expect.poll(async () => page.locator(".ln-word__zh").allTextContents(), { timeout: 5000 }).toContain("本");
    await page.locator(".ln-word", { hasText: "本" }).getByTestId("word-row").click();
    await page.getByTestId("word-card").locator(".ln-ex").first().waitFor({ timeout: 10_000 });
    await page.getByTestId("word-card").locator(".ln-star").click();
    expect(await page.getByTestId("word-card").locator(".ln-star").getAttribute("aria-pressed")).toBe("true");
    await page.close();
  });

  it("a review session of 10 cards awards only positive XP", async () => {
    const page = await open("/on-tap");
    const examplePacks: string[] = [];
    page.on("request", (r) => { if (/\/packs\/zh\/vocab-.+-e\d+\.json$/.test(r.url())) examplePacks.push(r.url()); });
    await page.getByTestId("review-start").click();
    await page.getByTestId("review-card").click();
    await page.locator(".rv-ex [lang=zh]").first().waitFor(); // ví dụ đến từ gói tách sẵn (add-practice-examples)
    expect(examplePacks.length).toBeGreaterThan(0);
    await page.getByTestId("review-good").click();
    for (let i = 1; i < 10; i += 1) {
      await page.getByTestId("review-card").click();
      await page.getByTestId("review-good").click();
    }
    await page.getByTestId("review-done").waitFor();
    expect(await page.getByTestId("review-done").textContent()).toContain("100 XP");
    await expect.poll(async () => page.locator(".sh-learner").getAttribute("aria-label"), { timeout: 5000 }).toContain("100 XP");
    await page.close();
  });

  it("schedule: add a plan, tick it, see +5 XP", async () => {
    const page = await open("/lich-hoc");
    await page.getByTestId("plan-input").fill("Học 10 từ HSK 1");
    await page.getByTestId("plan-add").click();
    await page.locator(".sc-row", { hasText: "Học 10 từ HSK 1" }).getByTestId("plan-done").click();
    await expect.poll(async () => page.locator(".sc-xp").allTextContents(), { timeout: 5000 }).toContain("+5 XP");
    await page.close();
  });

  it("speaking corner: hover a word to see meaning + pinyin; the practice box is there", async () => {
    const page = await open("/hoc/luyen-noi");
    await page.getByTestId("speak-card").waitFor({ timeout: 10_000 });
    const word = page.locator(".gl-w").first();
    await word.waitFor({ timeout: 10_000 });
    await word.hover();
    await page.locator(".gl-tip").first().waitFor();
    expect((await page.locator(".gl-tip__py").first().textContent())?.length ?? 0).toBeGreaterThan(0);
    expect(await page.getByTestId("speak-check").count()).toBe(1);
    await page.getByTestId("speak-next").click();
    await page.getByTestId("speak-card").waitFor();
    await page.close();
  });

  it("sentences: topic group cards filter the list; the HSK 3.0 note opens", async () => {
    const page = await open("/hoc/mau-cau");
    await page.getByTestId("level-3").click();
    await page.getByTestId("topic-group-di-lai").click();
    const count = async (): Promise<number> => Number((await page.locator(".ln-tools .hm-note").textContent())?.match(/\d+/)?.[0] ?? 0);
    await expect.poll(count).toBe(250);
    await page.getByTestId("topic-all").click();
    await expect.poll(count).toBe(1000);
    await page.getByTestId("hsk-note").locator("summary").click();
    expect(await page.getByTestId("hsk-note").textContent()).toContain("2.245");
    await page.close();
  });

  it("topic groups fit a 360 px phone", async () => {
    const page = await open("/hoc/luyen-noi", 360, 780);
    await page.getByTestId("topic-group-giao-tiep").waitFor({ timeout: 10_000 });
    // chữ tra nghĩa trong câu là nút nội dòng (miễn trừ WCAG 2.5.8) → chỉ xét tràn ngang + thẻ nhóm
    expect((await layoutProblems(page)).filter((p) => !p.startsWith("small"))).toEqual([]);
    const heights = await page.locator(".tp-card").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(56);
    await page.close();
  });

  it("review works for sentences too", async () => {
    const page = await open("/on-tap");
    await page.locator(".ln-chip", { hasText: "Mẫu câu giao tiếp" }).click();
    await page.getByTestId("review-start").click();
    await page.getByTestId("review-card").click();
    await page.getByTestId("review-good").click();
    await expect.poll(async () => page.locator(".hm-note", { hasText: "2/10" }).count(), { timeout: 5000 }).toBeGreaterThan(0);
    await page.close();
  });

  it.each([[360, 780], [1280, 800]] as const)("deck page layout at %i px", async (width, height) => {
    const page = await open("/hoc/tu-vung", width, height);
    await page.getByTestId("word-row").first().waitFor({ timeout: 10_000 });
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});
