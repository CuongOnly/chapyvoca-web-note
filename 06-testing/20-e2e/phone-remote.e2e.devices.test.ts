// @purpose Spec phone-remote đầu-cuối: máy chiếu (Chromium) + điện thoại (viewport 360, isMobile) qua server Fastify thật: bật điều khiển → nhập mã → Cho phép → "Tiếp" trên điện thoại quay tên → ✓ trên điện thoại = +10 cho tổ trên màn chiếu; Yên tĩnh từ điện thoại không làm rớt kết nối; điện thoại không tràn ngang, nút ≥ 56 px.
// @standards UX-01, MOB-01/04, SEC-12, CC-13 (tên giả)
import { chromium, type Browser } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../05-source/backend/server/src/core/app/build-app";
import { denyAll } from "../../05-source/backend/server/src/core/auth/auth-plugin";
import { loadConfig } from "../../05-source/backend/server/src/core/config/load-config";
import type { PoolLike } from "../../05-source/backend/server/src/core/db/pool";
import { serveDist, type DistServer } from "../50-devices/serve-dist";

let browser: Browser;
let site: DistServer;
let api: Awaited<ReturnType<typeof buildApp>>;
let apiBase = "";
const noDb: PoolLike = { connect: () => Promise.reject(new Error("no database in this test")), end: () => Promise.resolve() };

beforeAll(async () => {
  site = await serveDist({ api: () => apiBase });
  api = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: site.url }), { pool: noDb, ping: () => Promise.resolve(false), auth: denyAll }, { logger: false });
  apiBase = await api.listen({ port: 0, host: "127.0.0.1" });
  browser = await chromium.launch();
}, 60_000);
afterAll(async () => {
  await browser.close();
  await api.close();
  await site.close();
});

describe("Phone remote", () => {
  it("pair with a code, approve, spin and judge from the phone", async () => {
    const projector = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
    await projector.goto(`${site.url}/lop-hoc`);
    await projector.getByTestId("classroom-ready").waitFor();
    await projector.getByTestId("roster-new").click();
    await projector.getByTestId("roster-name").fill("Lớp 6B");
    await projector.getByTestId("roster-names").fill("Hà An\nLý Bình\nTô Chi\nVũ Dương");
    await projector.getByTestId("roster-teams").selectOption("2");
    await projector.getByTestId("roster-save").click();
    await projector.getByTestId("roster-count").waitFor();
    await projector.getByTestId("pick-magic-wheel").click();
    await projector.getByTestId("wheel-spin").waitFor();
    await projector.getByTestId("remote-start").click();
    const code = (await projector.getByTestId("remote-code").textContent()) ?? "";
    expect(code).toMatch(/^[0-9]{6}$/);

    const phone = await (await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" })).newPage();
    await phone.goto(`${site.url}/remote`);
    await phone.getByTestId("remote-code-input").fill(code);
    await phone.getByRole("button", { name: "Kết nối" }).click();
    await phone.getByTestId("remote-waiting").waitFor();
    await projector.getByTestId("remote-approve").click();
    await phone.getByTestId("remote-controls").waitFor();

    await phone.getByTestId("remote-main").click(); // Tiếp ▶ = quay
    await projector.getByTestId("judge-bar").waitFor({ timeout: 5000 });
    await expect.poll(async () => phone.getByTestId("remote-student").textContent(), { timeout: 5000 }).toMatch(/An|Bình|Chi|Dương/);
    await expect.poll(async () => phone.getByTestId("remote-main").textContent(), { timeout: 5000 }).toMatch(/Chính xác/);
    await phone.getByTestId("remote-main").click(); // ✓
    await expect.poll(async () => (await projector.locator("[data-testid=scoreboard] .lr-score__num").allTextContents()).map(Number).reduce((a, b) => a + b, 0), { timeout: 5000 }).toBe(10);

    await phone.getByRole("button", { name: /Yên tĩnh/ }).click(); // đổi shell trên máy chiếu KHÔNG được làm rớt điện thoại
    await expect.poll(async () => phone.getByRole("button", { name: /Yên tĩnh/ }).getAttribute("aria-pressed"), { timeout: 5000 }).toBe("true"); // vòng: máy chiếu đổi → trạng thái về điện thoại
    await phone.waitForTimeout(600);
    expect(await phone.getByTestId("remote-controls").isVisible()).toBe(true);
    expect(await projector.getByTestId("remote-start").count()).toBe(0);

    expect(await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    const box = await phone.getByTestId("remote-main").boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(56);
  });
});
