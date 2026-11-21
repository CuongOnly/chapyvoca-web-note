// @purpose Spec add-launch-access đầu-cuối trên bản build thật, ở chế độ mặc định (CHƯA mở bán): thẻ chân trang (dưới Liên kết) hiện QR KHÔNG kèm số tiền ngay, dùng lại mã còn chờ khi tải lại, tiền về → cúi chào tại chỗ; /tang-co: QR KHÔNG kèm số tiền, nút chấm sao cạnh QR; tiền về (máy chủ giả báo đã nhận) → Chapy cúi chào cảm ơn kèm số tiền; /mua-goi không có bảng giá mà là lời Chapy rủ học miễn phí; hộp đánh giá 5 sao: ✕ → "Đánh giá tiếp / Để sau nha", để sau → đóng; chọn sao → ô kể thêm → gửi → cảm ơn; 360 px không tràn
// @standards UX-01, MOB-01, WCAG, ADR-0019
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { layoutProblems } from "../50-devices/viewports";
import { serveDist, type DistServer } from "../50-devices/serve-dist";

const CODE = "CG7Q2M9KXA";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
let browser: Browser;
let site: DistServer;

beforeAll(async () => {
  site = await serveDist();
  browser = await chromium.launch();
}, 60_000);
afterAll(async () => { await browser.close(); await site.close(); });

/** Máy chủ giả cho quà tặng + đánh giá; `paid()` = tiền đã về. */
async function fakeGift(page: Page): Promise<{ readonly paid: () => void; readonly ratings: unknown[]; readonly created: () => number }> {
  let isPaid = false;
  let created = 0;
  const ratings: unknown[] = [];
  await page.route("https://vietqr.app/**", (r) => r.fulfill({ contentType: "image/png", body: PNG }));
  await page.route("**/api/public/gifts", (r) => { created += 1; return r.fulfill({ json: { code: CODE, bank: { account: "0123456789", bankCode: "MBBank", accountName: "NGUYEN VAN A" }, qrUrl: `https://vietqr.app/img?${new URLSearchParams({ acc: "0123456789", bank: "MBBank", des: CODE }).toString()}` } }); });
  await page.route(`**/api/public/gifts/${CODE}`, (r) => r.fulfill({ json: isPaid ? { status: "paid", amountVnd: 25000 } : { status: "pending", amountVnd: null } }));
  await page.route("**/api/public/ratings", (r) => { ratings.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }); });
  return { paid: () => { isPaid = true; }, ratings, created: () => created };
}

const open = async (path: string, width = 1280): Promise<{ readonly page: Page; readonly gift: Awaited<ReturnType<typeof fakeGift>> }> => {
  const page = await browser.newPage({ locale: "vi-VN", viewport: { width, height: 900 }, isMobile: width < 768, hasTouch: width < 768, reducedMotion: "reduce" });
  const gift = await fakeGift(page);
  await page.goto(`${site.url}${path}`);
  return { page, gift };
};

describe("Launch: free for now, gift Chapy grass, 5-star rating", () => {
  it("the footer card shows an amount-free QR right away, reuses the pending code and bows once paid", async () => {
    const { page, gift } = await open("/hoc");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => { scrollTo(0, document.body.scrollHeight); });
    await page.getByTestId("footer-gift-qr").waitFor({ timeout: 10_000 });
    const small = await page.locator("[data-testid=footer-gift-qr] img").getAttribute("src");
    expect(new URL(small ?? "https://x/").searchParams.has("amount")).toBe(false);
    expect(await page.getByTestId("footer-gift-qr").textContent()).toContain(CODE);
    await page.reload();
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => { scrollTo(0, document.body.scrollHeight); });
    await page.getByTestId("footer-gift-qr").waitFor({ timeout: 10_000 });
    expect(gift.created()).toBe(1); // mã còn chờ được dùng lại — không tạo lượt tặng mới mỗi lần tải trang
    gift.paid();
    await page.locator(".gf-quick [data-testid=gift-thanks]").waitFor({ timeout: 15_000 });
    expect(await page.locator(".gf-quick .gf-bow").getAttribute("src")).toContain("pose-bow");
    await page.close();
  });

  it("the gift page shows an amount-free QR and thanks with a bow once paid", async () => {
    const { page, gift } = await open("/tang-co");
    await page.getByTestId("gift-pay").waitFor({ timeout: 10_000 });
    const qr = await page.locator(".gf-qr img").getAttribute("src");
    expect(new URL(qr ?? "https://x/").searchParams.has("amount")).toBe(false);
    expect(await page.getByTestId("pay-code").textContent()).toBe(CODE);
    expect(await page.getByTestId("gift-rate").isVisible()).toBe(true);
    gift.paid();
    await page.getByTestId("gift-thanks").waitFor({ timeout: 15_000 });
    expect(await page.getByTestId("gift-thanks").textContent()).toContain("25.000");
    expect(await page.locator(".gf-bow").getAttribute("src")).toContain("pose-bow");
    await page.close();
  });

  it("the plans page is Chapy's free-for-now message, not a price list", async () => {
    const { page } = await open("/mua-goi");
    await page.getByTestId("checkout-free").waitFor({ timeout: 10_000 });
    expect(await page.locator(".co-plans").count()).toBe(0);
    await page.getByTestId("checkout-gift").click();
    await page.getByTestId("gift-ready").waitFor();
    await page.close();
  });

  it("closing the rating asks 'keep rating / later'; stars open a comment box and sending thanks the learner", async () => {
    const { page, gift } = await open("/hoc");
    await page.locator("footer.sf").waitFor({ timeout: 10_000 });
    const ask = (): Promise<void> => page.evaluate(() => { dispatchEvent(new CustomEvent("chapy:rate", { detail: { context: "section:test", manual: true } })); });
    await ask();
    await page.getByTestId("rating-dialog").waitFor({ timeout: 10_000 });
    await page.getByTestId("rate-close").click();
    await page.getByTestId("rate-leaving").waitFor();
    await page.getByTestId("rate-later").click();
    await page.getByTestId("rating-dialog").waitFor({ state: "detached" });
    await ask();
    await page.getByTestId("rate-star-4").click();
    await page.getByTestId("rate-comment").fill("Chapy dễ thương");
    await page.getByTestId("rate-send").click();
    await page.getByText("Cảm ơn bạn nhiều lắm").waitFor();
    expect(gift.ratings).toEqual([{ stars: 4, comment: "Chapy dễ thương", context: "section:test" }]);
    await page.close();
  });

  it("gift and free pages fit a 360 px phone", async () => {
    for (const path of ["/tang-co", "/mua-goi"]) {
      const { page } = await open(path, 360);
      await page.locator(".gf-hero").waitFor({ timeout: 10_000 });
      expect(await layoutProblems(page), path).toEqual([]);
      await page.close();
    }
  });

  it("a new learner picks a level right on the lesson page, then the lesson opens without leaving it", async () => {
    const page = await browser.newPage({ locale: "vi-VN", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const saved: unknown[] = [];
    await page.route("**/api/learner/profile", (r) => {
      if (r.request().method() === "POST") { saved.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }); }
      return r.fulfill({ json: { googleName: "Bạn Mới", googleImage: null, googleLinked: true, profile: null } });
    });
    await page.goto(`${site.url}/hoc/tu-vung`);
    await page.getByTestId("learn-onboard").waitFor({ timeout: 10_000 });
    expect(new URL(page.url()).pathname).toBe("/hoc/tu-vung"); // không bị đẩy sang /ca-nhan
    await page.getByTestId("profile-save").click();
    await page.getByTestId("profile-level-error").waitFor(); // chưa chọn trình độ → Chapy nhắc
    await page.getByTestId("level-2").click();
    await page.getByTestId("profile-save").click();
    await page.getByTestId("learn-onboard").waitFor({ state: "detached", timeout: 10_000 });
    expect(new URL(page.url()).pathname).toBe("/hoc/tu-vung");
    expect(saved).toHaveLength(1);
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});
