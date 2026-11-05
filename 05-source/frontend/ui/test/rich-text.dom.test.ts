// @purpose Rich text: tách đoạn TeX đúng, chữ thường không nạp KaTeX, công thức ra DOM KaTeX, dữ liệu độc hại không tạo link/ảnh/script.
// @standards CC-13, TS-03, SEC-24
import { beforeAll, describe, expect, it } from "vitest";
import { renderRichText, splitTex } from "../src/index";

beforeAll(() => {
  // trang thật có <!doctype html>; DOM giả mặc định ở quirks mode (KaTeX từ chối)
  Object.defineProperty(document, "compatMode", { value: "CSS1Compat", configurable: true });
});

describe("splitTex", () => {
  it("splits text, inline and display math; \\$ stays a dollar sign", () => {
    expect(splitTex("Tính $x^2$ khi $$x=3$$ giá 5\\$")).toEqual([
      { kind: "text", value: "Tính " }, { kind: "inline", value: "x^2" }, { kind: "text", value: " khi " },
      { kind: "display", value: "x=3" }, { kind: "text", value: " giá 5$" },
    ]);
  });
  it("an unmatched $ is plain text", () => {
    expect(splitTex("giá $5")).toEqual([{ kind: "text", value: "giá $5" }]);
  });
});

describe("Formulas render without trusting the data", () => {
  it("plain text uses text nodes only (no KaTeX, no HTML)", async () => {
    const el = document.createElement("span");
    await renderRichText(el, { text: "<img src=x onerror=alert(1)> 2 + 3", format: "plain" });
    expect(el.textContent).toBe("<img src=x onerror=alert(1)> 2 + 3");
    expect(el.querySelector("img, .katex")).toBeNull();
  });
  it("tex segments become KaTeX DOM; chemistry works; hostile commands create no link or script", async () => {
    const el = document.createElement("span");
    await renderRichText(el, { text: "Nước $\\ce{H2O}$, $\\frac{1}{2}$ và $\\href{javascript:alert(1)}{x}$ <script>x</script>", format: "tex" });
    expect(el.querySelectorAll(".katex").length).toBeGreaterThanOrEqual(2);
    expect(el.querySelector("a, script, img")).toBeNull();
    expect(el.textContent).toContain("<script>x</script>");
  });
});
