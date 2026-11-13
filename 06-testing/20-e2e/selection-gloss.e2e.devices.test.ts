// @purpose Spec add-selection-gloss đầu-cuối trên bản build thật: trong hội thoại bài "Bán hàng", tô đen 光 → bảng hiện pinyin CỦA BÀI (guāng, nhãn "pinyin của bài") + từ 光临 trong từ điển + bản dịch cả câu; tô trọn câu → đúng pinyin và bản dịch đã soạn; Esc đóng; trên điện thoại bảng nằm trong màn hình
// @standards rule 7 (chính xác: chỉ dữ liệu đã soạn), MOB-01..05, WCAG (role=dialog, Esc)
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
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

const LESSON = "/nghe-nghiep/ban-hang/chao-don-khach";

/** Tô đen [from, to) trong câu hội thoại đầu tiên (đi theo các nút chữ như người dùng kéo chuột). */
async function select(p: Page, from: number, to: number): Promise<void> {
  await p.locator(".cr-line .sg-line").first().evaluate((el, [a, b]) => {
    const nodes: Text[] = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n instanceof Text) nodes.push(n);
    const at = (k: number): [Text, number] => {
      let left = k;
      for (const n of nodes) { if (left <= n.data.length) return [n, left]; left -= n.data.length; }
      const last = nodes[nodes.length - 1];
      return last ? [last, last.data.length] : [document.createTextNode(""), 0];
    };
    const r = document.createRange();
    r.setStart(...at(a ?? 0));
    r.setEnd(...at(b ?? 0));
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(r);
  }, [from, to]);
}

async function open(width: number): Promise<Page> {
  const p = await browser.newPage({ viewport: { width, height: 860 }, reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768 });
  await p.goto(`${site.url}${LESSON}`);
  await p.getByTestId("career-tab-dialogue").click();
  await p.locator(".cr-line .gl-w").first().waitFor({ timeout: 10_000 }); // từ điển đã nạp
  return p;
}

describe("Select to gloss", () => {
  it("one character shows the lesson's pinyin, the touched word and the whole sentence translation", async () => {
    const p = await open(1280);
    await select(p, 2, 3); // 欢迎光临！… → 光
    const pop = p.getByTestId("selection-gloss");
    await pop.waitFor({ timeout: 8000 });
    const text = await pop.textContent();
    expect(text).toContain("guāng");
    expect(text).toContain("pinyin của bài");
    expect(text).toContain("光临");
    expect(text).toContain("Chào mừng quý khách! Anh/chị cần gì ạ?");
    await p.keyboard.press("Escape");
    await expect.poll(() => pop.count()).toBe(0);
    await p.close();
  });

  it("the whole sentence shows exactly the authored pinyin and translation", async () => {
    const p = await open(1280);
    await select(p, 0, "欢迎光临！请问您需要什么？".length);
    const pop = p.getByTestId("selection-gloss");
    await pop.waitFor({ timeout: 8000 });
    expect(await pop.textContent()).toContain("Huānyíng guānglín! Qǐngwèn nín xūyào shénme?");
    expect(await pop.textContent()).toContain("Nghĩa (bản dịch của bài):");
    await p.close();
  });

  it("on a phone the panel stays on screen", async () => {
    const p = await open(360);
    await select(p, 0, 2);
    const box = await p.getByTestId("selection-gloss").boundingBox({ timeout: 8000 });
    expect(box && box.x >= 0 && box.x + box.width <= 360).toBe(true);
    await p.close();
  });
});
