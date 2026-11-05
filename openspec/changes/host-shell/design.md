## Interfaces

```ts
// engine-kit/src/bridge/stage-channel.ts — @standards SEC-03, TS-03, CC-04
/** Shell state the Stage mirrors. */
export interface ShellState { readonly locale: Locale; readonly gradeBand: GradeBand; readonly scheme: 'light' | 'dark'; readonly quiet: boolean; }
/** Messages between Console and Stage (versioned; unknown messages are dropped). */
export type StageMessage =
  | { readonly v: 1; readonly type: 'shell.state'; readonly state: ShellState }
  | { readonly v: 1; readonly type: 'stage.hello' }                         // Stage asks for the current state
  | { readonly v: 1; readonly type: 'roster.set'; readonly students: readonly StudentPublic[] };
export interface StageChannel {
  post(message: StageMessage): void;
  /** Returns unsubscribe. Incoming data is validated; invalid messages are ignored. */
  subscribe(listener: (message: StageMessage) => void): () => void;
  close(): void;
}
/** BroadcastChannel-backed channel ('classplay-stage'); `factory` injectable for tests. */
export function createStageChannel(factory?: (name: string) => BroadcastChannelLike): StageChannel;
/** Copies only id, displayName, avatarId, teamId (SEC-03) — used on send AND receive. */
export function toStudentPublic(input: unknown): StudentPublic | undefined;

// storage/src/preferences/preferences.ts — @standards SEC-12, CC-04
/** Small key/value store for UI preferences (never S1). */
export interface PreferenceStore { get(key: PreferenceKey): Promise<unknown>; set(key: PreferenceKey, value: unknown): Promise<void>; }
export type PreferenceKey = 'locale' | 'gradeBand' | 'scheme' | 'quiet';
// storage/src/preferences/preferences.dexie.ts → createDexiePreferenceStore(dbName?)
// storage/src/preferences/preferences.memory.ts → createMemoryPreferenceStore(initial?)

// app-classroom/src/app/shell-state.ts — @standards CC-01 (logic only, no React)
/** Load ShellState from preferences with defaults (vi, g1-2, light, quiet=false) and validation. */
export function loadShellState(prefs: PreferenceStore): Promise<ShellState>;
export function saveShellState(prefs: PreferenceStore, state: ShellState): Promise<void>;

// app-classroom/src/app/router.tsx — @standards CC-01
export type RouteId = 'home' | 'console' | 'stage';
export function routeOf(pathname: string): RouteId;                 // unknown → 'home'
export function useRoute(): RouteId;                                 // popstate-aware
export function navigate(path: '/' | '/console' | '/stage'): void;

// app-classroom/src/app/locale-context.tsx — LocaleProvider + useT() + useShell() (React glue only)
```

Files in `app-classroom/src`: `main.tsx` (boot), `app/{router.tsx, error-boundary.tsx, shell-state.ts, shell-context.tsx, fonts.css, app.css}`,
`routes/home/home-page.tsx`, `routes/console/console-page.tsx`, `routes/stage/stage-page.tsx`, `i18n/{vi,en}.json` (+ new keys).
`index.html` = brand head draft; `public/{manifest.webmanifest, robots.txt, fonts/*.woff2}`; `vite.config.ts`
(react plugin, `envPrefix: 'VITE_PUBLIC_'`, `build.sourcemap: 'hidden'`, CSP meta injected in build only, dev port 5173).

Tools: `00-bootstrap/30-tools/security/scan-bundle.mjs [dist]` — fails on: `sourceMappingURL` comments, `import.meta.env.X` in `src` where X is not `VITE_PUBLIC_*`
(and not MODE/DEV/PROD/BASE_URL/SSR), secret patterns (`postgres(ql)?://`, `-----BEGIN … PRIVATE KEY-----`, `sk_live_`, AWS keys),
values of `process.env` vars named in `SCAN_SECRET_VARS` (CI sets it; the script never reads `.env*`). Scripts: `dev`, `build`, `preview`, `security:scan-bundle`.

Device / e2e tests (Vitest project `devices`, Playwright, served from `dist/` by a 30-line static server helper with SPA fallback):
- `06-testing/50-devices/serve-dist.ts` (helper), `console.devices.test.ts` (14 viewports on /console: no overflow, targets ≥ 48),
- `06-testing/20-e2e/stage-sync.e2e.devices.test.ts` (open Stage popup, switch to English, both windows `lang=en` < 1 s; reload keeps prefs; localStorage empty).

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Localizer, locale store, document lang | engine-kit i18n (add-i18n-vi-en) | reuse; LocalePreferencePort adapts PreferenceStore |
| Theme attributes, tokens, buttons | ui `applyTheme`, `tokens.css`, `base.css` | reuse |
| Viewports list | `console-kit.devices.test.ts` VIEWPORTS (2nd copy would be the 3rd use incl. prototype) | **extract** `06-testing/50-devices/viewports.ts` now; both device tests import it |
| StudentPublic type | contracts | reuse |
| Router | none in stack | new 60-line router (no dependency) |
| KV storage | storage skeleton (Dexie planned) | new `preferences/*` inside storage; storage-local adds repos later |

## Rejected approaches
- localStorage for preferences — SEC-12 lint ban; IndexedDB via Dexie (already in the stack).
- CSP with `unsafe-inline` for Vite dev — dev only; production meta is strict (ADR-0011). JSON-LD is a non-executed data block.
- Google Fonts CDN — runtime network call in classroom mode (rule 5); fonts self-hosted.

## Budgets
- Shell JS ≤ 250 KB gzip, measured on the built `dist/assets/*.js` (96 KB at ship). Fonts: 9 woff2 (Be Vietnam Pro 400/600, Baloo 2 700 × vi/latin/latin-ext),
  164 KB on disk, ~110 KB actually fetched for Vietnamese text (unicode-range), `font-display: swap`. en dictionary is a static import (< 1 KB), not lazy.
- Stage boot: no network after first load; BroadcastChannel only.
