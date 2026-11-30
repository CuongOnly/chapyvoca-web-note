// @purpose Spec paywall (add-paywall, bước Mua gói) đầu-cuối trên bản build thật, API giả lập đúng hợp đồng: khách thấy 5 gói (giá, % giảm, giá/tháng) và bấm Chọn → đăng nhập Google; học viên chọn gói → mã QR + số tiền + nội dung CV… sao chép được → máy chủ báo "paid" → "Đã mở khoá đến hết ngày dd/mm/yyyy"; trang cá nhân hiện "Còn N ngày"; 360 px không tràn. SHOTS=<thư mục> → lưu ảnh chụp để xem giao diện.
// @standards UX-01, MOB-01, WCAG (role=status), ADR-0019
import { join } from "node:path";
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer, TEST_PROFILE } from "../50-devices/serve-dist";
import { openSales } from "../50-devices/open-sales";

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

const PLANS = [
  { code: "m1", months: 1, priceVnd: 62300, listPriceVnd: 89000, perMonthVnd: 62300, firstPriceVnd: null },
  { code: "m3", months: 3, priceVnd: 160000, listPriceVnd: 267000, perMonthVnd: 53333, firstPriceVnd: null },
  { code: "m6", months: 6, priceVnd: 267000, listPriceVnd: 534000, perMonthVnd: 44500, firstPriceVnd: null },
  { code: "y1", months: 12, priceVnd: 427000, listPriceVnd: 1068000, perMonthVnd: 35583, firstPriceVnd: null },
  { code: "y3", months: 36, priceVnd: 961000, listPriceVnd: 3204000, perMonthVnd: 26694, firstPriceVnd: null },
];
const CODE = "CV7K3M9QXA";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
const NONE = { active: false, free: false, unlocked: false, firstPurchase: true, lastDay: null, daysLeft: 0, periods: [] };
const ACTIVE = { active: true, free: false, unlocked: true, firstPurchase: false, lastDay: "2027-02-16", daysLeft: 91, periods: [{ plan: "m3", source: "purchase", startsAt: "2026-11-17T03:00:00.000Z", lastDay: "2027-02-16", active: true }] };

/** Giả lập API billing (+ hồ sơ học viên khi `learner`); `pay()` = ngân hàng báo tiền về. */
async function fakeApi(page: Page, learner: boolean): Promise<{ readonly pay: () => void }> {
  let paid = false;
  await page.route("https://vietqr.app/**", (r) => r.fulfill({ contentType: "image/png", body: PNG }));
  await page.route("**/api/learner/profile", (r) => learner ? r.fulfill({ json: { googleName: "Nguyễn Thử", googleImage: null, googleLinked: true, profile: TEST_PROFILE } }) : r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "c" } }));
  await page.route("**/api/billing/plans", (r) => r.fulfill({ json: { plans: PLANS } }));
  await page.route("**/api/billing/access", (r) => r.fulfill({ json: paid ? ACTIVE : NONE }));
  await page.route("**/api/billing/orders", (r) => r.fulfill({ json: {
    code: CODE, plan: "m3", months: 3, amountVnd: 160000, payBy: new Date(Date.now() + 86_400_000).toISOString(),
    bank: { account: "0123456789", bankCode: "MBBank", accountName: "NGUYEN VAN A" },
    qrUrl: "https://vietqr.app/img?" + new URLSearchParams({ acc: "0123456789", bank: "MBBank", amount: "160000", des: CODE }).toString(),
  } }));
  await page.route(`**/api/billing/orders/${CODE}`, (r) => r.fulfill({ json: { code: CODE, status: paid ? "paid" : "pending", amountVnd: 160000, paidAt: paid ? new Date().toISOString() : null } }));
  return { pay: () => { paid = true; } };
}

const open = async (path: string, learner: boolean, width = 1280): Promise<{ readonly page: Page; readonly pay: () => void }> => {
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width, height: 900 }, isMobile: width < 768, hasTouch: width < 768 });
  await openSales(page); // luồng đang bán gói
  const { pay } = await fakeApi(page, learner);
  await page.goto(`${site.url}${path}`);
  return { page, pay };
};

const shot = async (page: Page, name: string): Promise<void> => {
  const dir = process.env["SHOTS"];
  if (dir) await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true });
};

describe("Mua gói", () => {
  it("displays plan prices when the valid public plans response omits firstPriceVnd", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 900 } });
    await openSales(page); // luồng đang bán gói
    const plansWithoutFirstPrice = PLANS.map((plan) => Object.fromEntries(Object.entries(plan).filter(([key]) => key !== "firstPriceVnd")));
    await page.route("**/api/learner/profile", (r) => r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "synthetic" } }));
    await page.route("**/api/billing/plans", (r) => r.fulfill({ json: { plans: plansWithoutFirstPrice } }));
    await page.route("**/api/billing/access", (r) => r.fulfill({ json: NONE }));
    await page.goto(`${site.url}/mua-goi`);

    const monthlyPlan = page.getByTestId("plan-m1");
    await monthlyPlan.waitFor({ state: "visible", timeout: 15_000 });
    expect(await monthlyPlan.textContent()).toContain("62.300");
    await page.close();
  }, 30_000);

  it("signed-in Google learner can retry a failed public plans request without signing in again", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 1280, height: 900 } });
    await openSales(page); // luồng đang bán gói
    await page.route("**/api/learner/profile", (r) => r.fulfill({ json: { googleName: "Nguyễn Thử", googleImage: null, googleLinked: true, profile: TEST_PROFILE } }));
    let planRequests = 0;
    await page.route("**/api/billing/plans", (r) => {
      planRequests += 1;
      return planRequests === 1
        ? r.fulfill({ status: 503, json: { errorKey: "error.service.unavailable", correlationId: "synthetic" } })
        : r.fulfill({ json: { plans: PLANS } });
    });
    let signInRequests = 0;
    await page.route("**/api/auth/sign-in/social", (r) => {
      signInRequests += 1;
      return r.fulfill({ json: { url: "/ca-nhan", redirect: true } });
    });
    await page.route("**/api/billing/access", (r) => r.fulfill({ json: NONE }));
    await page.goto(`${site.url}/mua-goi`);

    await page.getByRole("button", { name: /thử lại|tải lại/i }).waitFor({ state: "visible", timeout: 15_000 });
    await page.getByRole("button", { name: /thử lại|tải lại/i }).click();
    await page.getByTestId("plan-y3").waitFor({ timeout: 15_000 });
    expect(planRequests).toBe(2);
    expect(signInRequests).toBe(0);
    await page.close();
  }, 30_000);

  it("guest sees five plans with prices and is sent to Google sign-in", async () => {
    const { page } = await open("/mua-goi", false);
    await page.getByTestId("plan-y3").waitFor({ timeout: 15_000 });
    await expect(page.getByTestId("plan-m3").textContent()).resolves.toMatch(/Giảm 40%[\s\S]*160\.000 ₫[\s\S]*267\.000 ₫[\s\S]*53\.333 ₫/);
    await expect(page.getByTestId("plan-y1").textContent()).resolves.toContain("1 năm");
    await expect(page.getByTestId("plan-m1").textContent()).resolves.toMatch(/Giảm 30%[\s\S]*62\.300 ₫[\s\S]*89\.000 ₫/); // gói 1 tháng giảm 30% (V0013), không còn giá lần đầu
    await shot(page, "guest-1280");
    let signIn = false;
    await page.route("**/api/auth/sign-in/social", (r) => { signIn = true; return r.fulfill({ json: { url: "/ca-nhan", redirect: true } }); });
    await page.getByTestId("plan-m1").getByRole("button").click();
    await expect.poll(() => signIn).toBe(true);
    await page.close();
  });

  it("learner pays by QR and sees the unlocked last day", async () => {
    const { page, pay } = await open("/mua-goi", true);
    await page.getByTestId("access-none").waitFor({ timeout: 15_000 });
    await page.getByTestId("plan-m3").getByRole("button").click();
    await page.getByTestId("pay-panel").waitFor();
    await expect(page.getByTestId("pay-code").textContent()).resolves.toBe(CODE);
    await expect(page.getByTestId("pay-amount").textContent()).resolves.toBe("160.000 ₫");
    await expect(page.locator(".co-qr img").getAttribute("src")).resolves.toContain(`des=${CODE}`);
    await shot(page, "pay-1280");
    pay();
    await page.getByTestId("pay-done").waitFor({ timeout: 15_000 });
    await expect.poll(() => page.getByTestId("pay-done").textContent(), { timeout: 10_000 }).toContain("16/02/2027"); // ngày cuối hiện sau khi tải lại quyền dùng
    await page.close();
  }, 30_000);

  it("a reload during the transfer brings the same QR back; once paid, a reload says it is done", async () => {
    const { page, pay } = await open("/mua-goi", true);
    await page.getByTestId("plan-m3").getByRole("button").click();
    await page.getByTestId("pay-panel").waitFor({ timeout: 15_000 });
    await page.reload();
    await page.getByTestId("pay-panel").waitFor({ timeout: 15_000 }); // không mất QR khi lỡ tải lại
    await expect(page.getByTestId("pay-code").textContent()).resolves.toBe(CODE);
    pay();
    await page.reload();
    await page.getByTestId("pay-done").waitFor({ timeout: 15_000 });
    await page.close();
  }, 40_000);

  it("a guest who picked a plan comes back from Google sign-in straight to that plan's QR", async () => {
    const { page } = await open("/mua-goi?goi=m3", true); // Google trả về /mua-goi?goi=m3 sau khi đăng nhập
    let body = "";
    page.on("request", (q) => { if (q.url().endsWith("/api/billing/orders") && q.method() === "POST") body = q.postData() ?? ""; });
    await page.getByTestId("pay-panel").waitFor({ timeout: 15_000 });
    expect(JSON.parse(body)).toEqual({ plan: "m3" });
    expect(new URL(page.url()).search).toBe(""); // tham số đã dùng xong — tải lại không tạo đơn mới
    await page.close();
  }, 30_000);

  it("fits 360 px for plans and the QR panel; profile shows days left", async () => {
    const { page, pay } = await open("/mua-goi", true, 360);
    await page.getByTestId("plan-y3").waitFor({ timeout: 15_000 });
    expect(await layoutProblems(page)).toEqual([]);
    await shot(page, "plans-360");
    await page.getByTestId("plan-m3").getByRole("button").click();
    await page.getByTestId("pay-panel").waitFor();
    expect(await layoutProblems(page)).toEqual([]);
    expect(await page.getByTestId("pay-save-qr").isVisible()).toBe(true); // trả bằng chính điện thoại: lưu ảnh QR để chọn trong app ngân hàng
    await expect(page.getByTestId("pay-save-qr").getAttribute("href")).resolves.toContain(`des=${CODE}`);
    await shot(page, "pay-360");
    pay();
    await page.goto(`${site.url}/ca-nhan`);
    await page.getByTestId("access-active").waitFor({ timeout: 15_000 });
    await expect(page.getByTestId("access-active").textContent()).resolves.toMatch(/Còn 91 ngày[\s\S]*16\/02\/2027/);
    await shot(page, "account-360");
    await page.close();
  }, 30_000);
});
