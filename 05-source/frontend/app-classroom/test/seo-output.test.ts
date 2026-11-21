/**
 * @file 05-source/frontend/app-classroom/test/seo-output.test.ts
 * @purpose Bảo đảm HTML trang chủ và sitemap phát hành các URL SEO chuẩn, chỉ gồm trang công khai có thể lập chỉ mục
 * @exports -
 * @reuses node:fs, node:url, vitest
 * @standards SEO, CC-04
 * @change openspec/changes/improve-public-seo
 */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const sourceHtml = fileURLToPath(new URL("../index.html", import.meta.url));
const builtHtml = fileURLToPath(new URL("../dist/index.html", import.meta.url));
const sitemapPath = fileURLToPath(new URL("../dist/sitemap.xml", import.meta.url));
const bannerPath = fileURLToPath(new URL("../dist/banner-share.jpg", import.meta.url));
const html = readFileSync(existsSync(builtHtml) ? builtHtml : sourceHtml, "utf8");

function metaContent(document: string, name: string): string | undefined {
  const attribute = name.startsWith("og:") ? `property="${name}"` : `name="${name}"`;
  const tag = document.match(/<meta\s+[^>]*>/g)?.find((candidate) => candidate.includes(attribute));
  return tag?.match(/content="([^"]*)"/)?.[1];
}

function sitemapLocations(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
}

describe("Homepage metadata uses the canonical origin", () => {
  it("names the brand variants and the free FAQ in structured data that matches the visible About block", () => {
    const ld = /<script type="application\/ld\+json" id="seo-jsonld">([^<]+)<\/script>/u.exec(html)?.[1] ?? "{}";
    const graph: unknown = JSON.parse(ld);
    const text = JSON.stringify(graph);
    for (const name of ["Chapy Voca", "Chapy tiếng Trung", "FAQPage", "WebApplication", "isAccessibleForFree"]) expect(text).toContain(name);
    const faq = /"@type":"FAQPage".*?"mainEntity":\[(.*?)\]\}/u.exec(text)?.[1] ?? "";
    expect(faq.match(/"@type":"Question"/gu)?.length).toBe(5); // đủ 5 câu, không rỗng
    expect(html).toContain('data-testid="home-about"'); // khối hiển thị được dựng sẵn trong HTML
    expect(html).toContain("ChapyVoca có miễn phí không?");
  });

  it("publishes the approved Chinese HSK title, description, canonical and share metadata", () => {
    expect(html).toContain("<title>ChapyVoca (Chapy Voca) – Học tiếng Trung miễn phí cùng capybara Chapy</title>");
    expect(metaContent(html, "description")).toBe("ChapyVoca (Chapy Voca) – học tiếng Trung miễn phí cùng chú capybara Chapy: từ vựng HSK 1–9 có pinyin, Hán Việt, 12 trò chơi, luyện dịch, luyện nói. Không cần cài app.");
    expect(metaContent(html, "keywords")).toBe("chapyvoca, chapy voca, chapy tiếng trung, chapy voca tiếng trung, học tiếng trung miễn phí, học tiếng trung free, học tiếng trung online, capybara tiếng trung, kapybara tiếng trung, từ vựng hsk, luyện thi hsk");
    expect(html).toMatch(/<link\s+rel=["']canonical["']\s+href=["']https:\/\/chapyvoca\.io\.vn\/?["']/);
    expect(metaContent(html, "og:title")).toBe("ChapyVoca – Học tiếng Trung miễn phí cùng capybara Chapy");
    expect(metaContent(html, "og:description")).toBe("Học tiếng Trung free cùng chú capybara Chapy: từ vựng HSK 1–9, 12 trò chơi, luyện dịch, luyện nói — ngay trên trình duyệt.");
    expect(metaContent(html, "og:url")).toBe("https://chapyvoca.io.vn");
    expect(metaContent(html, "og:type")).toBe("website");
    expect(metaContent(html, "og:image")).toBe("https://chapyvoca.io.vn/banner-share.jpg");
    expect(existsSync(bannerPath)).toBe(true);
  });
});

describe("Sitemap matches the public canonical URL set", () => {
  it("is XML containing each canonical public URL once", () => {
    expect(existsSync(sitemapPath)).toBe(true);
    const xml = readFileSync(sitemapPath, "utf8");
    expect(xml).toMatch(/^<\?xml version=["']1\.0["'] encoding=["']UTF-8["']\?>/);
    expect(xml).toContain("<urlset");
    expect(xml).toContain("</urlset>");
    const locations = sitemapLocations(xml);
    expect(locations.at(0)).toBe("https://chapyvoca.io.vn/"); // trang chủ trước, rồi mọi trang công khai (add-seo-admin)
    expect(locations).toEqual(expect.arrayContaining(["https://chapyvoca.io.vn/hoc/tu-vung", "https://chapyvoca.io.vn/tro-choi", "https://chapyvoca.io.vn/luyen-dich"]));
    expect(new Set(locations).size).toBe(locations.length);
    expect(locations.every((location) => location.startsWith("https://chapyvoca.io.vn/"))).toBe(true);
  });

  it("excludes classroom-only, administrative, authenticated and duplicate host routes", () => {
    expect(existsSync(sitemapPath)).toBe(true);
    const xml = readFileSync(sitemapPath, "utf8");
    expect(xml).not.toMatch(/<loc>[^<]*(?:\/lop-hoc|\/admin|\/api|www\.chapyvoca\.io\.vn)[^<]*<\/loc>/);
  });
});
