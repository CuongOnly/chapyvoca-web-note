## Interfaces
All in `05-source/frontend/engine-kit/src/i18n/` (exported through `engine-kit/src/index.ts`). No React, no DOM except `document-locale.ts`.

```ts
// dictionary.ts — @standards TS-01, CC-07
/** Supported UI locales (same union as contracts.Localizer['locale']). */
export type Locale = Localizer['locale'];               // 'vi' | 'en'
export const DEFAULT_LOCALE: Locale;                     // 'vi'
/** Flat key → message map, e.g. { "console.next": "Tiếp" }. */
export type Dictionary = Readonly<Record<string, string>>;
/** Dictionaries per locale; `vi` is required (source of truth). */
export type Catalog = { readonly vi: Dictionary } & Partial<Readonly<Record<Exclude<Locale, 'vi'>, Dictionary>>>;
/** Merge layers left→right (later wins); returns a new frozen object. */
export function mergeDictionaries(...layers: readonly Dictionary[]): Dictionary;
/** Parameter names used by a message: "Chào {name}" → ["name"]. */
export function paramsOf(message: string): readonly string[];

// format-message.ts — @standards TS-02, SEC-24 (output is plain text; callers never use innerHTML)
/** Replace {param}; plural via sibling keys `<key>.one` / `<key>.other` chosen with Intl.PluralRules on params.count. */
export function formatMessage(message: string, params?: MessageParams): string;   // plural choice lives in localizer (needs locale)

// localizer.ts — @standards ALG-* n/a, CC-04 (no globals), TS-07
export interface LocalizerOptions {
  readonly catalog: Catalog;
  /** Published overrides (translation manager, ADR-0013 §3); applied on top of bundled dictionaries. */
  readonly overrides?: Partial<Readonly<Record<Locale, Dictionary>>>;
  /** Called once per missing key (dev warning / telemetry); never throws. */
  readonly onMissing?: (key: string, locale: Locale) => void;
}
/** contracts.Localizer over layered dictionaries. Fallback: active locale → vi → key. Never throws. */
export function createLocalizer(locale: Locale, options: LocalizerOptions): Localizer;

// intl-format.ts — @standards TS-08, CC-07, ALG-12 — also exports pluralCategory(count, locale)
/** Cached Intl formatters per locale. */
export function formatNumber(value: number, locale: Locale): string;      // 1250 → "1.250" (vi) / "1,250" (en)
export function formatDate(date: Date, locale: Locale, style?: 'short' | 'long'): string;
export function formatList(items: readonly string[], locale: Locale): string;

// locale-store.ts — @standards SEC-12 (no localStorage; preference port injected), CC-04
/** Where the chosen locale is kept (host wires IndexedDB; tests use memory). Not S1. */
export interface LocalePreferencePort { load(): Promise<unknown>; save(locale: Locale): Promise<void>; }  // unknown: stored data is untrusted
export interface LocaleStore {
  readonly current: Locale;
  set(locale: Locale): Promise<void>;
  /** Returns unsubscribe. */
  subscribe(listener: (locale: Locale) => void): () => void;
}
/** Starts at the saved locale, else DEFAULT_LOCALE ('vi'). Unknown saved values fall back to 'vi'. */
export function createLocaleStore(port: LocalePreferencePort): Promise<LocaleStore>;

// document-locale.ts — @standards MOB-04 (screen readers need lang)
/** Sets <html lang> (and dir="ltr") for the locale. */
export function applyDocumentLocale(doc: Document, locale: Locale): void;
```

Tools (`00-bootstrap/30-tools/i18n/`, plain Node, no new dependency):
- `check.mjs` — for every `**/src/i18n/vi.json` under `05-source`: sibling `en.json` exists; same key set; same `{params}` per key;
  no empty `en` value; `.one`/`.other` pairs complete. Prints `file:key reason`, exits 1 on any problem. Script `pnpm i18n:check`, added to `pnpm check`.
- `extract.mjs` — writes `i18n-catalog.json` (sorted): `{ key, source: "code", vi, en, params, file }` for every key. Input for ADR-0013 publishing.

Dictionaries in this change: `games/_template/src/i18n/en.json`, `games/magic-wheel/src/i18n/en.json`,
`app-classroom/src/i18n/{vi,en}.json` (shell basics: app name, language names, switch label). Feature dictionaries arrive with each feature.

## Behaviour notes
- Switching locale: shell UI re-renders from `LocaleStore.subscribe`; Stage and remote receive it over the stage channel (host-shell).
  A game already mounted keeps its `ctx.i18n` (contract is frozen and has no change event) and uses the new locale at its next mount.
- Keys: `area.thing.state` lowercase dotted (`console.next`, `game.wheel.title`). Question text and roster names are never keys.

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Localizer type | `contracts.Localizer` | reuse (no contract change) |
| Localizer impl | `engine-kit/src/i18n/localizer.ts` skeleton | implement here (engine-core leaves it to this change) |
| Persistence | `storage` ports (storage-local, not built) | new tiny `LocalePreferencePort`; host-shell adapts storage to it |
| Plural rules / number format | `Intl.PluralRules`, `Intl.NumberFormat` | platform, no library |
| Message format library | i18next / FormatJS | rejected (size, ADR) — see proposal |
| JSON walking in tools | `docs-index.mjs` walker | different filter; 15 lines, not extracted (2nd use) |

## Rejected approaches
- ICU MessageFormat parser — overkill for vi/en; plural via `.one/.other` keys keeps dictionaries flat for Excel round-trip.
- Persist locale in `localStorage` — banned by SEC-12 lint selector; use the injected port.
- LESSONS: "Editing via Python heredoc … escapes became real newlines" → write tool code with the Edit tool.

## Budgets
- engine-kit i18n ≤ 2 KB gzip; shell dictionaries ≤ 3 KB gzip per locale; `en` shell dictionary loaded with dynamic import only when chosen.
- No network, no frame-time impact (formatters cached; no per-frame allocation, ALG-12).
