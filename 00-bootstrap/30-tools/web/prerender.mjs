/**
 * @file 00-bootstrap/30-tools/web/prerender.mjs
 * @purpose After `vite build` + SSR build: inject the landing HTML into dist/index.html (#root) and write dist/sitemap.xml
 *   Run from 05-source/frontend/app-classroom (its `build` script does this). SITE_ORIGIN overrides the placeholder domain.
 * @change openspec/changes/add-public-landing
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const dist = resolve("dist");
const { render } = await import(pathToFileURL(resolve("dist-ssr/prerender.js")).href);
const html = await render();
const indexPath = resolve(dist, "index.html");
const page = readFileSync(indexPath, "utf8");
const marker = '<div id="root"></div>';
if (!page.includes(marker)) throw new Error("prerender: #root marker not found in dist/index.html");
writeFileSync(indexPath, page.replace(marker, `<div id="root">${html}</div>`));

const origin = (process.env.SITE_ORIGIN ?? "https://chapyvoca.vn").replace(/\/$/, "");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
</urlset>
`;
writeFileSync(resolve(dist, "sitemap.xml"), sitemap);
console.log(`prerender: landing ${String(html.length)} chars injected; sitemap written for ${origin}`);
