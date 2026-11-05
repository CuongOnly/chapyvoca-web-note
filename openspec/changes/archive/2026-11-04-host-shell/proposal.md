## Why
The teacher needs a real web app to open: a Console (laptop or phone) and a Stage window on the projector that follow the
same theme and language. This is phase F0's "done when": two windows open, theme correct.

## What Changes
- Vite + React 19 shell `app-classroom` with a tiny built-in router (`/`, `/console`, `/stage`; no router library).
- Brand `<head>` (from brand-chapyvoca drafts), manifest, robots; self-hosted Be Vietnam Pro + Baloo 2 (Vietnamese subsets).
- Console: language switch (vi/en), grade-band theme, scheme, quiet mode, "Open Stage" button. Stage: waiting screen that follows the Console.
- `engine-kit/bridge/stage-channel.ts`: typed BroadcastChannel; roster messages are reduced to StudentPublic (SEC-03).
- Preferences (locale, theme, quiet) persisted in IndexedDB via `storage/preferences` (Dexie), never localStorage (SEC-12).
- Production CSP meta (ADR-0011 strict), hidden source maps, `VITE_PUBLIC_*` only; `pnpm security:scan-bundle` implemented and in CI.

## Options
1. **One SPA + 60-line router + BroadcastChannel (chosen)** — no new runtime library beyond the fixed stack; Stage loads the same cached bundle offline.
2. React Router — mature, but a new runtime dependency (ADR) for three routes.
3. Two Vite entry pages (console.html, stage.html) — simplest isolation, but two bundles to cache and duplicated boot code.

## Out of scope
- GameHost, registry, context factory (→ engine-core / turn-flow, F1). PWA service worker (→ F4). Phone remote route (→ phone-remote).
- Mascot component (stays in brand-chapyvoca).

## Impact
- Packages: app-classroom, engine-kit (bridge), storage (preferences), 00-bootstrap/30-tools/security. New runtime deps from the fixed stack: react, react-dom, dexie.
- Size: L by package count (no contract/accounts/data-layer change) → done as one change because each part is small; ≤ 12 tasks.
