## Why
The owner wants the public site rebuilt after their mockup (ADR-0015). The site keeps ChapyVoca's motif: Chapy, Vietnamese text and brand tokens.

The mockup asks for:
- a yellow header
- a learning map with XP
- a game arena
- an interactive Chinese study board with coloured tabs
- a sitemap footer
- a tablet rail and a phone bottom bar

## What Changes
- **Tokens:** `tokens.json` gains `site.sunny` and `site.sunny-dark`.
  - The generator emits `[data-site="sunny"]` with `--color-*` and `--sun-*`.
  - The contrast test covers the roles and the white-on-tab text.
- **Site frame** (`routes/site/*`):
  - header with a "Khu trò chơi" dropdown and a learner chip (XP via `<progress>`, no inline styles, which CSP blocks on prerender);
  - footer sitemap;
  - phone bottom bar with an orange centre button;
  - tablet rail;
  - one navigation model;
  - SPA links that are still real `<a href>`.
- **Home** (`routes/home/*`), replacing the old landing page:
  - hello h1;
  - learning map: an inline SVG drawing, 6 station links, chest, XP, Chapy;
  - game arena: 4 SVG thumbnails;
  - study board: 4 tabs, data from the zh packs, a listen button using speechSynthesis;
  - teacher band that reuses Steps.
- **Sitemap page** at `/so-do-trang`.
- **Router:** `navigate(path)` for any internal path, plus `usePath()`.
- **Motion** (CSS rung only):
  - Road draws itself, stations rise in, clouds drift, Chapy breathes, sparkles twinkle (≤ 1 Hz), the chest bobs, cards lift and rows rise.
  - It all stops with reduced motion or quiet mode.
  - Pop-in animations never scale targets, so they stay at least 48 px.

## Impact
- Standards: MOB-01..12, rule 8, PERFORMANCE §4/§8, SEO (one h1, real links).
- ADR-0015.
