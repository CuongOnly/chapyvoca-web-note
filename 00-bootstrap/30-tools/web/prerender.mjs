/**
 * @file 00-bootstrap/30-tools/web/prerender.mjs
 * @purpose Sau `vite build` + SSR build: dựng sẵn HTML cho MỌI trang công khai (app/seo.ts SEO_PAGES) → dist/<đường dẫn>/index.html, mỗi trang có <head> SEO riêng (tiêu đề, mô tả, canonical, Open Graph, Twitter, JSON-LD); ghi dist/sitemap.xml đủ trang + lastmod.
 *   Cài đặt SEO của quản trị: SEO_SETTINGS_URL=https://<api>/api/public/settings (khi build để triển khai) → ghi thẳng vào HTML tĩnh (Facebook/Zalo không chạy JS); thiếu / lỗi mạng → mặc định trong code (trang vẫn cập nhật <head> lúc chạy).
 *   Chạy từ 05-source/frontend/app-classroom (script `build` gọi file này); domain luôn là canonical.
 * @change openspec/changes/add-seo-admin
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const dist = resolve("dist");
const ssr = await import(pathToFileURL(resolve("dist-ssr/prerender.js")).href);
const template = readFileSync(resolve(dist, "index.html"), "utf8");
const ROOT = '<div id="root"></div>';
const SEO = /<!--seo-->[\s\S]*?<!--\/seo-->/u;
if (!template.includes(ROOT) || !SEO.test(template)) throw new Error("prerender: #root or <!--seo--> block not found in dist/index.html");

/** Cài đặt quản trị (chỉ khoá seo.*) khi có địa chỉ; lỗi → {} (mặc định). */
async function adminSettings() {
  const url = process.env.SEO_SETTINGS_URL;
  if (!url) return {};
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    const body = r.ok ? await r.json() : null;
    const values = body && typeof body.values === "object" ? body.values : {};
    return Object.fromEntries(Object.entries(values).filter(([k, v]) => k.startsWith("seo.") && typeof v === "string"));
  } catch { console.warn("prerender: SEO settings unavailable, using defaults"); return {}; }
}

const settings = await adminSettings();
for (const page of ssr.SEO_PAGES) {
  const html = await ssr.render(page.path);
  const head = `<!--seo-->\n${ssr.seoHeadHtml(ssr.seoFor(page.path, settings))}\n<!--/seo-->`;
  const out = template.replace(SEO, head).replace(ROOT, `<div id="root">${html}</div>`);
  const file = page.path === "/" ? resolve(dist, "index.html") : resolve(dist, `.${page.path}`, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, out);
}
writeFileSync(resolve(dist, "sitemap.xml"), ssr.sitemapXml(new Date().toISOString().slice(0, 10)));
console.log(`prerender: ${String(ssr.SEO_PAGES.length)} public pages + sitemap (${Object.keys(settings).length ? "admin SEO settings" : "default SEO"})`);
