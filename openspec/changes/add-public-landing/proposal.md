## Why
Visitors (teachers, schools, parents) need a public page that explains ChapyVoca and leads them into the app (ADR-0014).

## What Changes
- Route `/` = landing (vi default, en): hero with Chapy + one-line promise + CTA "Vào lớp học"; 3-step how-it-works; game gallery;
  grade bands; promises (fair name picks, positive-only scoring, works offline, no student accounts needed, privacy); FAQ; footer.
- SEO: real text in the built HTML (prerendered at build), title/description per locale, JSON-LD WebSite + SoftwareApplication, sitemap.xml.
- Design: international-quality layout from tokens/base.css, Chapy art, subtle motion only (reduced-motion safe), 320–1440 px.

## Options
1. **Prerender the React landing at build (chosen)** — one codebase, real HTML for Google, hydrates for the language switch.
2. Client-only SPA landing — simplest, but crawlers and link previews see an empty page.
3. Separate static site generator (Astro) — great output, but a second toolchain (ADR) for one page.

## Out of scope
Pricing/payments, blog, admin. Real domain name (placeholder chapyvoca.vn until the owner confirms).

## Impact
- app-classroom (routes/landing/*), a build-time prerender step, i18n keys. Size: M.
