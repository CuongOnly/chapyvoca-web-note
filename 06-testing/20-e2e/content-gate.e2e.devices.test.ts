// @purpose Spec paywall (add-paywall, khoá nội dung) đầu-cuối trên bản build thật (đang mở bán): bản build KHÔNG chứa gói HSK 3+ (chỉ máy chủ phục vụ); học viên chưa mua gói mở HSK 3 → chip có 🔒, dải "Đang xem trước 5 bài đầu" + nút Mở khoá → /mua-goi, từ của bản xem trước vẫn học được; học viên đã mở khoá → không có khoá, nhận gói đầy đủ; HSK 1 không khoá; 360 px không tràn. API giả lập: /api/learn/packs trả bản xem trước / đầy đủ từ tệp thật.
// @standards UX-01, MOB-01, SEC-04, ADR-0019
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readPack as read, servePacks } from "../50-devices/fake-packs";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer, TEST_PROFILE } from "../50-devices/serve-dist";
import { openSales } from "../50-devices/open-sales";

const APP = resolve(import.meta.dirname, "../../05-source/frontend/app-classroom");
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

/** Máy chủ giả: đủ gói khi `unlocked`, còn lại bản xem trước (cùng luật với máy chủ thật). */
async function fakeServer(page: Page, unlocked: boolean): Promise<void> {
  await page.route("**/api/learner/profile", (r) => r.fulfill({ json: { googleName: unlocked ? "Bạn Mở Khoá" : "Bạn Chưa Mua", googleImage: null, googleLinked: true, profile: TEST_PROFILE } })); // muốn học thì đăng nhập (add-launch-access): cả hai đều là học viên, khác nhau ở gói
  await page.route("**/api/billing/access", (r) => r.fulfill({ json: { active: unlocked, free: false, unlocked, firstPurchase: !unlocked, lastDay: unlocked ? "2027-02-16" : null, daysLeft: unlocked ? 91 : 0, periods: [] } }));
  await servePacks(page, unlocked);
}

const open = async (unlocked: boolean, width = 1280): Promise<Page> => {
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width, height: 900 }, isMobile: width < 768, hasTouch: width < 768 });
  await openSales(page); // luồng đang bán gói
  await fakeServer(page, unlocked);
  await page.goto(`${site.url}/hoc/tu-vung`);
  await page.getByTestId("level-3").waitFor({ timeout: 15_000 });
  return page;
};

describe("Khoá HSK 3+", () => {
  it("never ships HSK 3+ packs in the static build", () => {
    const dist = join(APP, "dist/packs/zh");
    expect(existsSync(join(dist, "grammar-1.json"))).toBe(true);
    for (const f of ["grammar-3.json", "vocab-tu_vung_mau-3.json", "sentences-4.json", "grammar-7-9.json"]) expect(existsSync(join(dist, f))).toBe(false);
  });

  it("a signed-in learner without a plan sees a lock and a preview of the first five lessons, and can go unlock", async () => {
    const page = await open(false);
    await expect(page.getByTestId("level-1").textContent()).resolves.not.toContain("🔒");
    await expect(page.getByTestId("level-3").textContent()).resolves.toContain("🔒");
    await page.getByTestId("level-3").click();
    await page.getByTestId("lock-banner").waitFor({ timeout: 10_000 });
    await expect(page.getByTestId("lock-banner").textContent()).resolves.toContain("5 bài đầu của HSK 3");
    await page.getByTestId("word-row").first().waitFor({ timeout: 10_000 });
    const full = read("vocab-tu_vung_mau-3.json").rows.length;
    const counter = page.locator("[role=status]").filter({ hasText: /\d+ mục/ }).first();
    await expect.poll(async () => Number((await counter.textContent())?.replace(/\D/g, "") ?? "0"), { timeout: 10_000 }).toBeLessThanOrEqual(50);
    expect(full).toBeGreaterThan(50); // gói thật dài hơn nhiều → bản xem trước thật sự bị cắt
    expect(await layoutProblems(page)).toEqual([]);
    await page.getByTestId("lock-unlock").click();
    await page.getByTestId("checkout-ready").waitFor({ timeout: 10_000 });
    await page.close();
  }, 30_000);

  it("an unlocked learner sees no lock and the whole level", async () => {
    const page = await open(true, 360);
    await page.getByTestId("level-3").click();
    await page.getByTestId("word-row").first().waitFor({ timeout: 10_000 });
    await expect(page.getByTestId("level-3").textContent()).resolves.not.toContain("🔒");
    expect(await page.getByTestId("lock-banner").count()).toBe(0);
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  }, 30_000);
});
