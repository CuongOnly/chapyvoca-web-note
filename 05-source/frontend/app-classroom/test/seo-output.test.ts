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
  it("publishes the approved Chinese HSK title, description, canonical and share metadata", () => {
    expect(html).toContain("<title>ChapyVoca - Nền tảng học từ vựng tiếng Trung &amp; Luyện thi HSK Miễn phí</title>");
    expect(metaContent(html, "description")).toBe("ChapyVoca là nền tảng học từ vựng tiếng Trung và luyện thi HSK 1-6 tốt nhất. Tính năng học qua trò chơi, flashcard thông minh giúp nhớ nhanh, thi đậu HSK dễ dàng.");
    expect(metaContent(html, "keywords")).toBe("học từ vựng tiếng trung, luyện thi hsk, từ vựng hsk 1, từ vựng hsk 2, phần mềm học tiếng trung, chapyvoca");
    expect(html).toMatch(/<link\s+rel=["']canonical["']\s+href=["']https:\/\/chapyvoca\.io\.vn\/?["']/);
    expect(metaContent(html, "og:title")).toBe("ChapyVoca - Học từ vựng tiếng Trung &amp; Luyện thi HSK");
    expect(metaContent(html, "og:description")).toBe("Học từ vựng tiếng Trung qua Flashcard và trò chơi tương tác. Ôn thi HSK hiệu quả với ChapyVoca.");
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
