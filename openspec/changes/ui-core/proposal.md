## Why
One token set and grade-band themes keep the Console, Stage and every game visually consistent, readable from the back
of the class, and responsive on phones — before any screen is built (phase F0).

## What Changes
- Tokens in ONE JSON (`ui/src/tokens/tokens.json`) → generated `tokens.css` (CSS variables) + typed `tokens.ts`; `pnpm tokens:check` keeps them in sync.
- Five grade-band themes (`preschool`, `g1-2`, `g3-5`, `g6-9`, `g10-11`) + a dark scheme; colours by role; brand colours from BRAND.md §2.
- `applyTheme()` sets `data-theme`, `data-intensity`, `data-scheme`, `data-motion` (reduced motion and teacher quiet mode always win).
- `base.css`: Console primitives (button, icon button, toolbar, card, focus ring, safe areas, 48/56/72 px targets, tabular numbers).
- A static demo page + device test at 14 viewports (320–1024 px, landscape, 200 % text) — MOB-01…05.

## Options
1. **JSON source + tiny generator + check (chosen)** — no new dependency; same pattern as `docs:index --check`; CSS ready before JS (no flash).
2. Style Dictionary — the tool DESIGN-SYSTEM names, but a new dev dependency for ~60 tokens; can replace the generator later without changing outputs.
3. Tokens only in TS, applied at runtime — flash of unstyled content on the projector, and CSS cannot be used by plain-DOM stage components without JS.

## Out of scope
- Stage components, rich text/KaTeX, React wrappers, virtual list → change `ui-stage-components` (F1, with engine-core).
- Self-hosted font files (host-shell ships the woff2 subsets; tokens name the families with system fallbacks).

## Impact
- Package `ui` only (+ tool, demo, device test). Standards: UX/MOB rows, DESIGN-SYSTEM §1–5, BRAND §2. Size: M.
