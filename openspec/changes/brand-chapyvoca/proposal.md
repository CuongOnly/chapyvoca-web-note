# Change: brand-chapyvoca

## Why
Owner-approved name ChapyVoca and mascot Chapy must appear in the app shell, browser tab, installed PWA icon, Google results and link previews (ADR-0012).

## What changes
- `app-classroom/index.html` head: title, favicon set, manifest, Open Graph, `WebSite` JSON-LD (draft in `draft/index-head.html`).
- `app-classroom/public/manifest.webmanifest` (draft in `draft/manifest.webmanifest`) and brand assets already exported to `public/`.
- `ui` tokens: brand colours from BRAND.md §2; `ui` component `mascot` (static image + optional CSS idle, reduced-motion aware).
- Stage: Chapy greeting on lesson start and group cheer at lesson end; empty/offline states use `chapy-256.webp`.

## Options
1. Static images + CSS (chosen) — lowest rung of the media ladder, ~35 KB per pose. 2. Lottie/Rive rig — later, only if new poses need motion.
