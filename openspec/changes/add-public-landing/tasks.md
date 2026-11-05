## Files
- 05-source/frontend/app-classroom/src/routes/landing/{landing-page.tsx,landing-sections.tsx,landing.css,use-reveal.ts}
- 05-source/frontend/app-classroom/src/prerender.tsx, 00-bootstrap/30-tools/web/prerender.mjs
- 05-source/frontend/app-classroom/src/app/{app.tsx,router.tsx}, src/routes/home/home-page.tsx (removed: replaced by landing), src/i18n/{vi,en}.json
- 05-source/frontend/app-classroom/package.json (build = vite build + ssr + prerender), test/router.test.ts (new routes)
- 06-testing/50-devices/landing.devices.test.ts, 06-testing/50-devices/viewports.ts (skip non-rendered elements), 05-source/frontend/ui/src/styles/base.css (no underline on a.cp-button), .dependency-cruiser.cjs (exclude build output), vite.config.ts (ssr.noExternal), .gitignore (dist-ssr/), .size-limit.json (landing chunk), public/sitemap (generated)
- 00-bootstrap/STATE.md (<= 3 lines)

## 1. Landing
- [x] 1.1 routes + lazy chunks; i18n keys
- [x] 1.2 sections, CSS, reveal hook
- [x] 1.3 prerender step + sitemap
- [x] 1.4 Check: `pnpm check` && `pnpm test:devices`; screenshots 360 / 1280 / 1920

## Phase log
- [x] plan · 2026-11-04 · owner chose public landing + single-page app (ADR-0014)
- [x] design · 2026-11-04 · prerendered React landing, rung-0 motion, lazy route chunks, budgets
- [x] test · 2026-11-04 · landing devices (no-JS HTML, sitemap, 15 viewports, reduced motion, CTA) + router aliases; red
- [x] build · 2026-11-04 · prerendered landing (react-dom/static, hydrate with defaults then restore prefs), lazy route chunks (landing 1.6 KB JS + 1.4 KB CSS), rung-0 motion + one IntersectionObserver; app total 101 KB gzip; 52 device tests; screenshots 1440/390 checked (link underline + phone header fixed)
- [ ] verify
- [x] review · 2026-11-04 · perf BLOCK→fixed: landing CSS now in the entry (prerendered page paints styled); HIGH fixed: LCP h1/lead never start transparent; HIGH size-glob: no change (esbuild follows dynamic imports: 96.9 KB entry + chunks = 101 KB measured); LOWs fixed: in-viewport items visible at hydration, breathe 4 iterations, Baloo 700 vi+latin preload

## Accepted LOW findings (follow-ups)
- LOW | main.tsx | PERF §3 | saved locale/quiet applied after hydration (brief text swap for English users) → set data-motion/lang early from a tiny inline-free bootstrap when storage-local lands
- LOW | landing-sections.tsx | design | emoji icons depend on OS fonts → replace with inline SVG icon set (ui-stage-components)
- [ ] ship
