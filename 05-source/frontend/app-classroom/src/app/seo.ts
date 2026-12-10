/**
 * @file 05-source/frontend/app-classroom/src/app/seo.ts
 * @purpose SEO một chỗ cho cả lúc chạy (cập nhật <head> khi đổi trang) lẫn lúc build (prerender từng trang công khai + sitemap): danh sách trang công khai lập chỉ mục được (tiêu đề, mô tả, độ ưu tiên), trang cá nhân → noindex; cài đặt quản trị nhóm "seo" (tên site, mẫu tiêu đề, mô tả, từ khoá, ảnh chia sẻ, mã xác minh Google/Bing, tiêu đề + mô tả riêng của 7 trang chính) đè mặc định; dựng thẻ meta / canonical / Open Graph / Twitter / JSON-LD (WebSite + EducationalOrganization + BreadcrumbList, Course cho góc học); thoát ký tự khi ghi chuỗi HTML (không chèn mã)
 * @exports SEO_ORIGIN, SeoPage, SEO_PAGES, SEO_OVERRIDABLE, SeoMeta, seoFor, seoHeadHtml, applySeo, sitemapXml
 * @reuses routes/home/i18n/vi.json (Hỏi nhanh — cùng nguồn chữ với khối hiển thị trên trang chủ)
 * @standards SEC (escape — dữ liệu quản trị là DỮ LIỆU), PERFORMANCE (thuần, không thư viện), ADR-0013 (cài đặt quản trị)
 * @change openspec/changes/add-seo-admin
 */

import homeVi from "../routes/home/i18n/vi.json";

/** Domain chuẩn (canonical). */
export const SEO_ORIGIN = "https://chapyvoca.io.vn";

/** Một trang công khai. */
export interface SeoPage { readonly id: string; readonly path: string; readonly title: string; readonly description: string; readonly priority: number; readonly course?: boolean }

/** Trang công khai lập chỉ mục được (thứ tự = sitemap). */
export const SEO_PAGES: readonly SeoPage[] = [
  { id: "home", path: "/", priority: 1, title: "Học tiếng Trung miễn phí cùng capybara Chapy", description: "ChapyVoca (Chapy Voca) – học tiếng Trung miễn phí cùng chú capybara Chapy: từ vựng HSK 1–9 có pinyin, Hán Việt, 12 trò chơi, luyện dịch, luyện nói." },
  { id: "learn", path: "/hoc", priority: 0.9, title: "Góc học tập tiếng Trung: từ vựng, ngữ pháp, mẫu câu", description: "Học tiếng Trung theo cấp HSK: từ vựng, ngữ pháp, động từ ly hợp, lượng từ, từ vựng thương mại, mẫu câu giao tiếp, luyện nói và đọc mỗi ngày — có thanh tiến độ cho từng góc." },
  { id: "vocab", path: "/hoc/tu-vung", priority: 0.9, course: true, title: "Từ vựng HSK 1–9 có pinyin, Hán Việt, ví dụ và phát âm", description: "Danh sách từ vựng HSK 3.0 từ cấp 1 đến 7–9: chữ Hán, pinyin, nghĩa tiếng Việt, âm Hán Việt, câu ví dụ và phát âm chuẩn. Lọc từ chưa học, đánh dấu sao để ôn." },
  { id: "grammar", path: "/hoc/ngu-phap", priority: 0.8, course: true, title: "Ngữ pháp tiếng Trung HSK theo cấp, có ví dụ", description: "Các điểm ngữ pháp tiếng Trung theo cấp HSK, giải thích dễ hiểu bằng tiếng Việt kèm câu ví dụ có pinyin và phát âm." },
  { id: "separable", path: "/hoc/ly-hop", priority: 0.7, course: true, title: "Động từ ly hợp tiếng Trung (离合词) có ví dụ", description: "Học động từ ly hợp tiếng Trung theo cấp HSK: cách tách, vị trí tân ngữ, ví dụ và phát âm." },
  { id: "measure", path: "/hoc/luong-tu", priority: 0.7, course: true, title: "Lượng từ tiếng Trung (量词) thường gặp theo HSK", description: "Lượng từ tiếng Trung theo cấp HSK với danh từ đi kèm, pinyin, nghĩa tiếng Việt và câu ví dụ." },
  { id: "business", path: "/hoc/thuong-mai", priority: 0.7, course: true, title: "Từ vựng tiếng Trung thương mại theo chủ đề", description: "Từ vựng tiếng Trung thương mại: mua bán, đàm phán, tài chính, xuất nhập khẩu, quản lý doanh nghiệp — có pinyin, nghĩa và ví dụ." },
  { id: "sentences", path: "/hoc/mau-cau", priority: 0.8, course: true, title: "Mẫu câu giao tiếp tiếng Trung theo chủ đề", description: "Hàng nghìn mẫu câu giao tiếp tiếng Trung theo chủ đề và cấp HSK, có pinyin, nghĩa tiếng Việt, nghe và luyện nói." },
  { id: "speaking", path: "/hoc/luyen-noi", priority: 0.6, title: "Luyện nói tiếng Trung, chấm phát âm từng chữ", description: "Đọc câu tiếng Trung và được chấm phát âm từng chữ, nhận ra thanh điệu sai — miễn phí ngay trên trình duyệt." },
  { id: "reading", path: "/hoc/doc", priority: 0.6, title: "Đọc tiếng Trung mỗi ngày có tra từ", description: "Bài đọc tiếng Trung ngắn mỗi ngày, chạm chữ để tra pinyin và nghĩa." },
  { id: "arcade", path: "/tro-choi", priority: 0.8, title: "12 trò chơi học từ vựng tiếng Trung vui, dễ nhớ", description: "Học từ vựng tiếng Trung qua 12 trò chơi: đập chuột chũi, bắn bong bóng pinyin, đua xe, bắt thanh điệu, thử thách 60 giây… Mỗi câu đúng được tính là đã học." },
  { id: "translate", path: "/luyen-dich", priority: 0.7, title: "Luyện dịch Việt → Trung: gõ, ghép thẻ hoặc nói", description: "Luyện dịch câu tiếng Việt sang tiếng Trung theo cấp HSK, từ dễ đến khó, có hẹn giờ và sửa lỗi từng chữ." },
  { id: "careers", path: "/nghe-nghiep", priority: 0.6, title: "Tiếng Trung theo nghề nghiệp", description: "Từ vựng và hội thoại tiếng Trung theo tình huống công việc của từng nghề." },
  { id: "league", path: "/thi-dua", priority: 0.5, title: "Bảng thi đua học tiếng Trung", description: "Bảng xếp hạng XP học tiếng Trung theo tuần — học mỗi ngày để lên bảng." },
  { id: "checkout", path: "/mua-goi", priority: 0.6, title: "Mở khoá HSK 3–9: gói học tiếng Trung giá ưu đãi", description: "Mở khoá toàn bộ từ vựng, ngữ pháp, mẫu câu HSK 3 đến 7–9. Thanh toán bằng chuyển khoản QR, mở khoá tự động; giá ưu đãi cho người mới." },
  { id: "gift", path: "/tang-co", priority: 0.3, title: "Tặng Chapy bó cỏ tươi 🌿", description: "Thương Chapy thì tặng Chapy một bó cỏ — bao nhiêu cũng được, Chapy sẽ soạn thêm thật nhiều bài học tiếng Trung cho bạn." },
  { id: "sitemap", path: "/so-do-trang", priority: 0.3, title: "Sơ đồ trang", description: "Mọi trang học tiếng Trung trên ChapyVoca." },
  { id: "privacy", path: "/chinh-sach-bao-mat", priority: 0.2, title: "Chính sách bảo vệ dữ liệu cá nhân", description: "Chính sách thu thập tối thiểu, đồng ý tự nguyện và bảo vệ dữ liệu cá nhân của ChapyVoca theo Luật 91/2025/QH15." },
  { id: "terms", path: "/dieu-khoan", priority: 0.2, title: "Điều khoản sử dụng & Phạm vi cung cấp", description: "Điều khoản sử dụng cổng học tiếng Trung miễn phí ChapyVoca — không đặt hàng, không thanh toán trực tuyến." },
];

/** Trang quản trị đặt riêng được tiêu đề + mô tả. */
export const SEO_OVERRIDABLE: readonly string[] = ["home", "learn", "vocab", "arcade", "translate", "league", "checkout"];

/** Trang cá nhân (không lập chỉ mục). */
const PRIVATE = ["/on-tap", "/lich-hoc", "/ca-nhan", "/hoi-dap"];

/** Thẻ SEO đã tính cho một đường dẫn. */
export interface SeoMeta {
  readonly title: string; readonly description: string; readonly ogTitle: string; readonly ogDescription: string; readonly ogUrl: string; readonly keywords: string; readonly canonical: string; readonly image: string;
  readonly index: boolean; readonly siteName: string; readonly google: string; readonly bing: string; readonly jsonLd: string;
}

const str = (v: unknown, d: string): string => (typeof v === "string" && v.trim() !== "" ? v.trim() : d);
/** Nội dung trang chủ (test seo-output ghim) — chủ site 2026-11-22: thương hiệu "ChapyVoca / Chapy Voca / Chapy tiếng Trung" + "học tiếng Trung miễn phí" + capybara Chapy; quản trị vẫn đè được. */
const HOME = {
  title: "ChapyVoca (Chapy Voca) – Học tiếng Trung miễn phí cùng capybara Chapy",
  description: "ChapyVoca (Chapy Voca) – học tiếng Trung miễn phí cùng chú capybara Chapy: từ vựng HSK 1–9 có pinyin, Hán Việt, 12 trò chơi, luyện dịch, luyện nói. Không cần cài app.",
  ogTitle: "ChapyVoca – Học tiếng Trung miễn phí cùng capybara Chapy",
  ogDescription: "Học tiếng Trung free cùng chú capybara Chapy: từ vựng HSK 1–9, 12 trò chơi, luyện dịch, luyện nói — ngay trên trình duyệt.",
} as const;
const DEFAULT_KEYWORDS = "chapyvoca, chapy voca, chapy tiếng trung, chapy voca tiếng trung, học tiếng trung miễn phí, học tiếng trung free, học tiếng trung online, capybara tiếng trung, kapybara tiếng trung, từ vựng hsk, luyện thi hsk";
/** Tên khác của thương hiệu (Google "site name" + truy vấn thương hiệu). */
const ALT_NAMES = ["Chapy Voca", "Chapy", "Chapy tiếng Trung", "Chapy Voca tiếng Trung", "ChapyVoca tiếng Trung", "chapyvoca.io.vn"];
const ORG_DESC = "ChapyVoca (Chapy Voca) – website học tiếng Trung miễn phí cùng chú capybara Chapy: từ vựng HSK 1–9, ngữ pháp, mẫu câu, trò chơi, luyện dịch, luyện nói.";
/** Số thứ tự các câu hỏi có trong file chữ (about.q1, about.q2…). */
const FAQ_IDS = Object.keys(homeVi).flatMap((k) => /^about\.q(\d+)$/u.exec(k)?.[1] ?? []).map(Number);
const faqText = (k: string): string => { const v: unknown = Reflect.get(homeVi, k); return typeof v === "string" ? v : ""; };

/** Riêng trang chủ: ứng dụng học miễn phí (WebApplication) + Hỏi nhanh (FAQPage — trùng chữ khối "Về ChapyVoca" đang hiển thị). */
function homeLd(siteName: string): Record<string, unknown>[] {
  const app = { "@type": "WebApplication", "@id": `${SEO_ORIGIN}/#app`, name: siteName, alternateName: ALT_NAMES, url: SEO_ORIGIN, applicationCategory: "EducationalApplication", operatingSystem: "Web, Android, iOS", inLanguage: "vi", isAccessibleForFree: true, description: ORG_DESC, offers: { "@type": "Offer", price: "0", priceCurrency: "VND" }, publisher: { "@id": `${SEO_ORIGIN}/#org` } };
  const faq = { "@type": "FAQPage", "@id": `${SEO_ORIGIN}/#faq`, inLanguage: "vi", mainEntity: FAQ_IDS.map((n) => ({ "@type": "Question", name: faqText(`about.q${String(n)}`), acceptedAnswer: { "@type": "Answer", text: faqText(`about.a${String(n)}`) } })) };
  return [app, faq];
}

/** Trang khớp đường dẫn ("/hoc/tu-vung/" → vocab); không có → null. */
function pageOf(path: string): SeoPage | null {
  const p = path.length > 1 ? path.replace(/\/+$/u, "") : path;
  return SEO_PAGES.find((x) => x.path === p) ?? null;
}

/** JSON-LD: WebSite + tổ chức giáo dục + breadcrumb (+ Course cho góc học). */
function jsonLdOf(page: SeoPage | null, m: { readonly siteName: string; readonly canonical: string; readonly title: string; readonly description: string }): string {
  const { siteName, canonical, title, description } = m;
  const org = { "@type": "EducationalOrganization", "@id": `${SEO_ORIGIN}/#org`, name: siteName, alternateName: ALT_NAMES, url: SEO_ORIGIN, logo: `${SEO_ORIGIN}/icon-512.png`, description: ORG_DESC, slogan: "Học tiếng Trung miễn phí cùng capybara Chapy" };
  const graph: Record<string, unknown>[] = [{ "@type": "WebSite", "@id": `${SEO_ORIGIN}/#site`, name: siteName, alternateName: ALT_NAMES, url: SEO_ORIGIN, description: ORG_DESC, inLanguage: "vi", publisher: { "@id": `${SEO_ORIGIN}/#org` } }, org];
  if (page?.id === "home") graph.push(...homeLd(siteName));
  if (page && page.path !== "/") {
    const parts = page.path.split("/").filter(Boolean);
    const items = [{ name: siteName, url: SEO_ORIGIN }, ...parts.map((_, i) => { const p = "/" + parts.slice(0, i + 1).join("/"); return { name: pageOf(p)?.title ?? p, url: SEO_ORIGIN + p }; })];
    graph.push({ "@type": "BreadcrumbList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, item: x.url })) });
  }
  if (page?.course) graph.push({ "@type": "Course", name: title, description, url: canonical, inLanguage: "vi", provider: { "@id": `${SEO_ORIGIN}/#org` }, isAccessibleForFree: true });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</gu, "\\u003c"); // không thể đóng thẻ <script>
}

/** Tiêu đề + mô tả (riêng của trang do quản trị đặt → mặc định của trang → mặc định site). */
function textsOf(page: SeoPage | null, s: Readonly<Record<string, unknown>>, siteName: string): { readonly title: string; readonly description: string; readonly ogTitle: string; readonly ogDescription: string } {
  const own = page !== null && SEO_OVERRIDABLE.includes(page.id);
  const at = (k: string): string => str(own ? s[`seo.page.${page.id}.${k}`] : "", "");
  return page?.id === "home" ? homeTexts(at, s) : pageTexts(page, at, s, siteName);
}

/** Trang chủ: tiêu đề đầy đủ đã duyệt (không qua mẫu), Open Graph riêng. */
function homeTexts(at: (k: string) => string, s: Readonly<Record<string, unknown>>): { readonly title: string; readonly description: string; readonly ogTitle: string; readonly ogDescription: string } {
  const title = at("title");
  const desc = at("description");
  return { title: title || HOME.title, description: desc || str(s["seo.description"], HOME.description), ogTitle: title || HOME.ogTitle, ogDescription: desc || str(s["seo.description"], HOME.ogDescription) };
}

/** Trang khác: tiêu đề theo mẫu quản trị. */
function pageTexts(page: SeoPage | null, at: (k: string) => string, s: Readonly<Record<string, unknown>>, siteName: string): { readonly title: string; readonly description: string; readonly ogTitle: string; readonly ogDescription: string } {
  const title = str(s["seo.titleTemplate"], "{page} | {site}").replace("{page}", at("title") || (page?.title ?? siteName)).replace("{site}", siteName);
  const description = at("description") || (page?.description ?? str(s["seo.description"], HOME.description));
  return { title, description, ogTitle: title, ogDescription: description };
}

/** Ảnh chia sẻ tuyệt đối. */
const imageOf = (v: unknown): string => {
  const img = str(v, "/banner-share.jpg");
  return img.startsWith("https://") ? img : SEO_ORIGIN + (img.startsWith("/") ? img : "/" + img);
};

/** SEO của `path` với cài đặt trang (khoá "seo.*"). */
export function seoFor(path: string, s: Readonly<Record<string, unknown>>): SeoMeta {
  const page = pageOf(path);
  const siteName = str(s["seo.siteName"], "ChapyVoca");
  const { title, description, ogTitle, ogDescription } = textsOf(page, s, siteName);
  const canonical = SEO_ORIGIN + (page?.path ?? path);
  return {
    title, description, ogTitle, ogDescription, ogUrl: page?.id === "home" ? SEO_ORIGIN : canonical, canonical, siteName, keywords: str(s["seo.keywords"], DEFAULT_KEYWORDS), image: imageOf(s["seo.ogImage"]),
    index: page !== null && !PRIVATE.some((p) => path.startsWith(p)),
    google: str(s["seo.googleVerification"], ""), bing: str(s["seo.bingVerification"], ""),
    jsonLd: jsonLdOf(page, { siteName, canonical, title, description }),
  };
}

const esc = (v: string): string => v.replace(/&/gu, "&amp;").replace(/"/gu, "&quot;").replace(/</gu, "&lt;").replace(/>/gu, "&gt;");

/** Các cặp thẻ meta (thuộc tính, tên, nội dung). */
function metaList(m: SeoMeta): readonly (readonly ["name" | "property", string, string])[] {
  return [
    ["name", "description", m.description], ["name", "keywords", m.keywords], ["name", "robots", m.index ? "index, follow, max-image-preview:large" : "noindex, follow"],
    ["property", "og:site_name", m.siteName], ["property", "og:type", "website"], ["property", "og:locale", "vi_VN"], ["property", "og:title", m.ogTitle], ["property", "og:description", m.ogDescription],
    ["property", "og:url", m.ogUrl], ["property", "og:image", m.image], ["name", "twitter:card", "summary_large_image"], ["name", "twitter:title", m.ogTitle],
    ["name", "twitter:description", m.ogDescription], ["name", "twitter:image", m.image],
    ...(m.google ? [["name", "google-site-verification", m.google] as const] : []), ...(m.bing ? [["name", "msvalidate.01", m.bing] as const] : []),
  ];
}

/** Khối <head> dạng chuỗi (prerender). */
export function seoHeadHtml(m: SeoMeta): string {
  return [`<title>${esc(m.title)}</title>`, ...metaList(m).map(([k, n, c]) => `<meta ${k}="${esc(n)}" content="${esc(c)}">`), `<link rel="canonical" href="${esc(m.canonical)}">`, `<script type="application/ld+json" id="seo-jsonld">${m.jsonLd}</script>`].join("\n");
}

/** Cập nhật <head> lúc chạy (đổi trang / quản trị đổi cài đặt) — chỉ đặt thuộc tính, không innerHTML. */
export function applySeo(m: SeoMeta): void {
  document.title = m.title;
  for (const [k, n, c] of metaList(m)) {
    let el = document.head.querySelector<HTMLMetaElement>(`meta[${k}="${n}"]`);
    if (!el) { el = document.createElement("meta"); el.setAttribute(k, n); document.head.append(el); }
    el.content = c;
  }
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.append(link); }
  link.href = m.canonical;
  let ld = document.getElementById("seo-jsonld");
  if (!ld) { ld = document.createElement("script"); ld.id = "seo-jsonld"; ld.setAttribute("type", "application/ld+json"); document.head.append(ld); }
  ld.textContent = m.jsonLd;
}

/** sitemap.xml của mọi trang lập chỉ mục được. */
export function sitemapXml(lastmod: string): string {
  const rows = SEO_PAGES.map((p) => `  <url><loc>${SEO_ORIGIN}${p.path}</loc><lastmod>${lastmod}</lastmod><changefreq>${p.priority >= 0.8 ? "daily" : "weekly"}</changefreq><priority>${p.priority.toFixed(1)}</priority></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}
