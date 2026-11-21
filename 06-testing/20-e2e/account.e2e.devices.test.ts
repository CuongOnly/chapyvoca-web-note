// @purpose Spec add-google-sign-in đầu-cuối trên bản build thật (API học viên giả lập bằng page.route — không gọi Google): khách thấy nút Google + ghi chú riêng tư; bấm nút → chuyển tới URL Google server trả; học viên mới điền đăng ký phụ (tên điền sẵn, chọn HSK 3, người đi làm) → hồ sơ + tên trên thẻ đầu trang; Góc học tập mở HSK 3; tên có link bị chặn ngay ở form; bố cục 360 không tràn
// @standards ADR-0017, UX-01, MOB-01..05, SEC-01 (không email trên trang)
import { chromium, type Browser, type Page, type Route } from "@playwright/test";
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

type Profile = Readonly<Record<string, unknown>> | null;

const GOOGLE_PIC = "https://lh3.googleusercontent.com/a/test-avatar=s96-c";

/** Giả lập API học viên: GET trả hồ sơ hiện tại, POST lưu lại (đúng hình dạng hợp đồng). */
async function fakeLearner(page: Page, start: Profile): Promise<{ readonly saved: () => Profile }> {
  let profile = start;
  // ảnh đại diện Google giả (máy test không ra mạng): PNG 1×1
  await page.route("https://lh3.googleusercontent.com/**", (r) => r.fulfill({ contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64") }));
  await page.route("**/api/learner/profile", async (route: Route) => {
    if (route.request().method() === "POST") { const body: unknown = JSON.parse(route.request().postData() ?? "null"); profile = typeof body === "object" && body !== null ? Object.fromEntries(Object.entries(body)) : null; await route.fulfill({ json: { ok: true } }); return; }
    await route.fulfill({ json: { googleName: "Nguyễn Thử", googleImage: GOOGLE_PIC, googleLinked: true, profile } });
  });
  return { saved: () => profile };
}

describe("Account (Google sign-in + profile)", () => {
  it("guest sees the Google button; pressing it goes to the URL the server returns", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    await page.route("**/api/learner/profile", (r) => r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "t" } })); // khách
    await page.route("**/api/auth/sign-in/social", (r) => r.fulfill({ json: { url: "https://accounts.google.com/o/oauth2/v2/auth?client_id=x", redirect: true } }));
    await page.route("https://accounts.google.com/**", (r) => r.fulfill({ body: "google", contentType: "text/plain" }));
    await page.goto(`${site.url}/ca-nhan`);
    await page.getByTestId("account-guest").waitFor();
    expect(await page.getByTestId("learner-chip-name").textContent()).toBe("Đăng nhập");
    await Promise.all([page.waitForURL(/accounts\.google\.com/), page.getByTestId("google-sign-in").click()]);
    await page.close();
  });

  it("server unreachable: Review says the server is waking up (not a sign-in prompt), Try again opens the lesson once it answers; a returning guest sees the invite at once", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    let up = false;
    await page.route("**/api/learner/profile", (r) => (up ? r.fulfill({ json: { googleName: "Nguyễn Thử", googleImage: null, googleLinked: true, profile: { displayName: "Nguyễn Thử", hskLevel: "1", persona: "worker", goal: "talk", dailyMinutes: 15, hideName: false } } }) : r.abort("connectionrefused")));
    await page.goto(`${site.url}/on-tap`);
    await page.getByTestId("learn-gate-offline").waitFor();
    expect(await page.getByTestId("gate-google").count()).toBe(0);
    expect(await page.getByTestId("learner-chip-name").textContent()).toBe(""); // chưa biết đã đăng nhập hay chưa → khung chờ, không ghi "Đăng nhập"
    up = true;
    await page.getByTestId("gate-retry").click();
    await expect.poll(async () => page.getByTestId("learner-chip-name").textContent(), { timeout: 5000 }).toBe("Nguyễn Thử");
    expect(await page.getByTestId("learn-gate-offline").count()).toBe(0);
    await page.unroute("**/api/learner/profile");
    await page.route("**/api/learner/profile", (r) => r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "t" } })); // đăng xuất → lần này là khách
    await page.reload();
    await page.getByTestId("gate-google").waitFor();
    await page.unroute("**/api/learner/profile");
    await page.route("**/api/learner/profile", (r) => new Promise((done) => { setTimeout(() => { void r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "t" } }).then(done); }, 3000); }));
    await page.reload();
    await page.getByTestId("gate-google").waitFor({ timeout: 1500 }); // khách quay lại: lời mời hiện ngay, không chờ máy chủ 3 s
    await page.close();
  });

  it("Start Google sign-in from any public page", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    await page.route("**/api/learner/profile", (r) => r.fulfill({ status: 401, json: { errorKey: "error.auth.required", correlationId: "t" } })); // khách
    await page.route("**/api/auth/sign-in/social", async (r) => {
      await r.fulfill({ json: { url: "https://accounts.google.com/o/oauth2/v2/auth?client_id=x", redirect: true } });
    });
    await page.route("https://accounts.google.com/**", (r) => r.fulfill({ body: "google", contentType: "text/plain" }));
    await page.goto(`${site.url}/hoc/tu-vung`);
    await page.getByTestId("gate-google").waitFor(); // muốn học thì cần đăng nhập: khách thấy Chapy mời đăng nhập (add-launch-access)
    expect(await page.locator('[data-testid="header-google-sign-in"]').count()).toBe(0);
    await page.getByTestId("header-learner-chip").click();
    await page.getByTestId("account-guest").waitFor();
    await Promise.all([page.waitForURL(/accounts\.google\.com/), page.getByTestId("google-sign-in").click()]);
    await page.close();
  });

  it("new learner fills the onboarding form → profile, name in the header, learn corner opens at HSK 3", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" });
    const api = await fakeLearner(page, null);
    await page.goto(`${site.url}/ca-nhan`);
    await page.getByTestId("profile-form").waitFor();
    expect(await page.getByTestId("profile-name").inputValue()).toBe("Nguyễn Thử");
    await page.getByTestId("level-3").click();
    await page.getByTestId("persona-worker").click();
    await page.getByTestId("profile-save").click();
    await page.getByTestId("account-profile").waitFor();
    expect(await page.getByTestId("account-google-linked").isVisible()).toBe(true);
    expect(await page.getByTestId("account-avatar-img").getAttribute("src")).toBe(GOOGLE_PIC);
    expect(await page.getByTestId("learner-chip-avatar").getAttribute("src")).toBe(GOOGLE_PIC);
    expect(await page.getByTestId("account-switch-google").isVisible()).toBe(true);
    expect(await page.getByTestId("account-sign-out").isVisible()).toBe(true);
    expect(api.saved()).toMatchObject({ displayName: "Nguyễn Thử", hskLevel: "3", persona: "worker" });
    expect(await page.getByTestId("learner-chip-name").textContent()).toBe("Nguyễn Thử");
    expect(await page.locator("body").innerText()).not.toMatch(/\S+@\S+\.\S+/u); // không email nào hiện trên trang
    await page.goto(`${site.url}/hoc/mau-cau`);
    await expect.poll(() => page.getByTestId("level-3").getAttribute("aria-checked"), { timeout: 10_000 }).toBe("true");
    await page.close();
  });

  it("a link in the display name is refused in the form", async () => {
    const p2 = await browser.newPage({ viewport: { width: 1280, height: 860 } });
    await fakeLearner(p2, null);
    await p2.goto(`${site.url}/ca-nhan`);
    await p2.getByTestId("profile-name").fill("xem www.spam.vn");
    await p2.getByTestId("profile-save").click();
    await p2.getByRole("alert").first().waitFor();
    expect(await p2.getByTestId("profile-name").getAttribute("aria-invalid")).toBe("true");
    await p2.close();
  });

  it.each([360, 1280])("profile pages fit at %i px", async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: width < 768, hasTouch: width < 768 });
    await fakeLearner(page, null);
    await page.goto(`${site.url}/ca-nhan`);
    await page.getByTestId("profile-form").waitFor();
    expect(await layoutProblems(page)).toEqual([]);
    await page.close();
  });
});
