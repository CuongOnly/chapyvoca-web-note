## Files
- 05-source/frontend/app-classroom/src/routes/landing/{landing-page.tsx,landing-sections.tsx,landing.css,use-reveal.ts}
- 05-source/frontend/app-classroom/src/prerender.tsx, 00-bootstrap/30-tools/web/prerender.mjs
- 05-source/frontend/app-classroom/src/app/{app.tsx,router.tsx}, src/routes/home/home-page.tsx (removed: replaced by landing), src/i18n/{vi,en}.json
- 05-source/frontend/app-classroom/package.json (build = vite build + ssr + prerender), test/router.test.ts (new routes)
- 06-testing/50-devices/landing.devices.test.ts, .gitignore (dist-ssr/), .size-limit.json (landing chunk), public/sitemap (generated)
- 00-bootstrap/STATE.md (<= 3 lines)

## 1. Landing
- [ ] 1.1 routes + lazy chunks; i18n keys
- [ ] 1.2 sections, CSS, reveal hook
- [ ] 1.3 prerender step + sitemap
- [ ] 1.4 Check: `pnpm check` && `pnpm test:devices`; screenshots 360 / 1280 / 1920

## Phase log
- [x] plan · 2026-11-04 · owner chose public landing + single-page app (ADR-0014)
- [x] design · 2026-11-04 · prerendered React landing, rung-0 motion, lazy route chunks, budgets
- [x] test · 2026-11-04 · landing devices (no-JS HTML, sitemap, 15 viewports, reduced motion, CTA) + router aliases; red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
