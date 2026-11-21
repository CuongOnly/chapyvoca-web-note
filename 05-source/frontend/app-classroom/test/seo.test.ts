/**
 * @file 05-source/frontend/app-classroom/test/seo.test.ts
 * @purpose SEO (add-seo-admin): mỗi trang công khai có tiêu đề/mô tả/canonical riêng, cài đặt quản trị đè mặc định (trang riêng, mẫu tiêu đề, ảnh chia sẻ, mã xác minh), trang cá nhân noindex, dữ liệu quản trị được thoát ký tự (không chèn được thẻ/script), JSON-LD có Course cho góc học, sitemap đủ trang
 * @exports -
 * @reuses app/seo
 * @standards CC-13, SEC (escape)
 * @change openspec/changes/add-seo-admin
 */
import { describe, expect, it } from "vitest";
import { SEO_PAGES, seoFor, seoHeadHtml, sitemapXml } from "../src/app/seo";

describe("SEO", () => {
  it("gives every public page its own title, description and canonical", () => {
    const titles = new Set(SEO_PAGES.map((p) => seoFor(p.path, {}).title));
    expect(titles.size).toBe(SEO_PAGES.length);
    const vocab = seoFor("/hoc/tu-vung/", {});
    expect(vocab.canonical).toBe("https://chapyvoca.io.vn/hoc/tu-vung");
    expect(vocab.title).toMatch(/Từ vựng HSK .* \| ChapyVoca$/u);
    expect(vocab.index).toBe(true);
    expect(vocab.jsonLd).toContain('"@type":"Course"');
  });

  it("applies admin settings and keeps private pages out of the index", () => {
    const s = { "seo.siteName": "Chapy", "seo.titleTemplate": "{page} — {site}", "seo.page.arcade.title": "Trò chơi tiếng Trung", "seo.ogImage": "/og-image.jpg", "seo.googleVerification": "abc-123" };
    const m = seoFor("/tro-choi", s);
    expect(m.title).toBe("Trò chơi tiếng Trung — Chapy");
    expect(m.image).toBe("https://chapyvoca.io.vn/og-image.jpg");
    expect(seoHeadHtml(m)).toContain('<meta name="google-site-verification" content="abc-123">');
    expect(seoFor("/", {}).title).toBe("ChapyVoca (Chapy Voca) – Học tiếng Trung miễn phí cùng capybara Chapy"); // thương hiệu + "miễn phí" (chủ site 2026-11-22)
    expect(seoFor("/ca-nhan", {}).index).toBe(false);
    expect(seoHeadHtml(seoFor("/ca-nhan", {}))).toContain('content="noindex, follow"');
  });

  it("escapes admin text so it can never inject markup", () => {
    const head = seoHeadHtml(seoFor("/", { "seo.description": '"><script>alert(1)</script>', "seo.siteName": "A</script><b>" }));
    expect(head).not.toMatch(/<script>alert|<\/script><b>/u);
    expect(head).toContain("&quot;&gt;&lt;script&gt;");
  });

  it("lists every public page in the sitemap", () => {
    const xml = sitemapXml("2026-11-17");
    for (const p of SEO_PAGES) expect(xml).toContain(`<loc>https://chapyvoca.io.vn${p.path}</loc>`);
    expect(xml).not.toContain("/ca-nhan");
  });
});
