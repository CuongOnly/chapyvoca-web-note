## Interfaces / files

```
app-classroom/src/routes/landing/
  landing-page.tsx      — <LandingPage/>: Hero, Steps, Games, Grades, Promises, Faq, Footer (pure render from t())
  landing-sections.tsx  — section components (each ≤ 40 lines), data arrays of i18n keys
  landing.css           — layout + motion (rung 0: @keyframes + transitions; transform/opacity only)
  use-reveal.ts         — useReveal(): one IntersectionObserver for the page; adds `is-visible` once; no-op under reduced motion
app-classroom/src/prerender.tsx — SSR entry: renderToString(<LandingPage/> in vi) for the build
00-bootstrap/30-tools/web/prerender.mjs — injects the SSR HTML into dist/index.html (#root) + writes dist/sitemap.xml
app-classroom/src/app/app.tsx — routes lazy-loaded (React.lazy): landing chunk never loads console code
app-classroom/src/app/router.tsx — `/` landing, `/lop-hoc` (+ `/app`, `/console` aliases) → console until single-page-classroom
```

Motion (DESIGN-SYSTEM §5 tokens, MOTION-MEDIA rung 0):
- Hero: heading/subtitle/CTA fade-up once on load (stagger 60 ms, `--motion-calm`, `--ease-out`); Chapy breathes (scale 1→1.02, 4 s).
- Sections: reveal on scroll (opacity + translateY 16 px, `--motion-base`), each element once; cards lift on hover (fine pointers only).
- `prefers-reduced-motion` / `data-motion="reduced"` → no transforms, content visible immediately (no hidden-until-observed content).

Performance: prerendered HTML (LCP = hero heading/text, no JS needed); hero image `chapy-256.webp` with `srcset` 512, explicit size,
`fetchpriority="high"`; logo lazy; fonts already swap; route chunks split; no runtime network calls.

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Tokens, buttons, cards, themes | ui tokens.css / base.css | reuse |
| i18n, locale switch | engine-kit localizer, LocaleSwitch, shell-context | reuse |
| Viewport checks | 06-testing/50-devices viewports.ts, serve-dist.ts | reuse |
| Reveal on scroll | none | new hook (one observer), CSS-only fallback |

## Rejected approaches
- Animation libraries (GSAP/Framer) for the landing — rung 0 CSS covers it at 0 KB (rule 11).
- Client-only landing — empty HTML for crawlers and link previews.

## Budgets
- Landing route JS chunk ≤ 12 KB gzip (+ shared React runtime); CSS ≤ 6 KB gzip total; hero image ≤ 35 KB; LCP < 1.5 s on mid phone (prerendered).
