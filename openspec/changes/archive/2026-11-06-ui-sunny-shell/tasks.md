## Files
- 05-source/frontend/ui/src/tokens/{tokens.json,tokens.css,tokens.generated.ts}, ui/test/contrast.test.ts, 00-bootstrap/30-tools/ui/build-tokens.mjs
- 05-source/frontend/app-classroom/src/routes/site/{site-nav.ts,site-icons.tsx,site-link.tsx,site-header.tsx,site-footer.tsx,mobile-nav.tsx,site-layout.tsx,site.css}
- 05-source/frontend/app-classroom/src/routes/home/{home-page.tsx,learning-map.tsx,map-art.tsx,game-arena.tsx,arena-art.tsx,study-board.tsx,board-data.ts,home.css}
- 05-source/frontend/app-classroom/src/routes/sitemap/sitemap-page.tsx, routes/shared/{speak.ts,zh-store.ts}
- 05-source/frontend/app-classroom/src/app/{app.tsx,router.tsx}, main.tsx, i18n/{vi,en}.json; routes/landing/landing-page.tsx removed
- 06-testing/50-devices/landing.devices.test.ts

## 1. Build
- [x] 1.1 sunny tokens + contrast test
- [x] 1.2 site frame + home + sitemap
## 2. Checks
- [x] 2.1 device matrix D01–D11b (no overflow, targets ≥ 48 px), board e2e (real packs, tab switch, SPA link), screenshots 1280/1920/820/390

## Phase log
- [x] plan · 2026-11-06 · owner mockup; inline SVG art (no downloaded images)
- [x] design · 2026-11-06
- [x] test · 2026-11-06
- [x] build · 2026-11-06
- [x] verify · 2026-11-06 · pnpm check 388, test:devices 74; fixed: pop animation shrank targets, 200% arena overflow, long grammar titles
- [x] review · 2026-11-06 · perf BLOCK (SVG-internal loops repaint, no low-tier/offscreen gating) → fixed (HTML cloud layer, tier-low static, IntersectionObserver pause, skeleton height, intro ≤ 0.6 s) → PASS. Follow-ups (Low): tiny home-board pack, set data-tier before hydrate, per-dot offscreen
- [x] ship · 2026-11-06 · merged
