## Why
ChapyVoca must work for Vietnamese teachers first and for English-language classes and reviewers next. Today only
`Localizer.locale: 'vi' | 'en'` exists in the contract; there are no dictionaries, no language switch and no check
that every key exists in both languages, so English would drift or show raw keys.

## What Changes
- `engine-kit/i18n`: implement `createLocalizer` (ICU-lite `{name}` params, plural `one/other`, fallback en → vi → key).
- Dictionaries per package: `src/i18n/vi.json` (source of truth) + `en.json`; shell dictionaries in `app-classroom/src/i18n/`.
- Locale choice: default `vi`; teacher picks Tiếng Việt / English in the Console; stored as a non-sensitive preference;
  `<html lang>` and `Intl` (numbers, dates, lists) follow it; Stage and remote follow the Console over the stage channel.
- Gate: `pnpm i18n:check` (inside `pnpm check`) fails on missing/extra keys, unused params or untranslated `en` values.
- Server errors stay `{errorKey, correlationId}` (SEC-04); the browser translates `errorKey`.
- `pnpm i18n:extract` writes `i18n-catalog.json` (key, vi text, params, source file) — the input the translation manager publishes (ADR-0013).
- Localizer accepts an optional override layer (published catalog cached in IndexedDB) on top of bundled dictionaries.

## Options
1. **Own localizer in engine-kit (chosen)** — ~150 lines, no new runtime dependency (rule 11, no ADR), already named in the
   contract and engine-core skeleton; works the same in DOM, canvas (Phaser text) and React. Risk: we write plural rules (only vi/en needed).
2. i18next + react-i18next — mature, but ~40 KB gzip, new runtime library (needs ADR), React-centric while games are imperative.
3. Build-time compiled messages (e.g. Paraglide) — smallest runtime, but a new toolchain step and generated code in every package.

## Out of scope
- Languages other than vi/en; right-to-left; translating question content (teacher data stays as written).
- Translating server logs or SQL messages.
- Admin console, settings and translation manager UI/DB/Excel: changes `add-admin-console`, `add-translation-manager` (ADR-0013).

## Impact
- Packages: engine-kit (localizer), ui (labels via keys), app-classroom (switch, dictionaries), games (en.json), 00-bootstrap/30-tools (i18n-check).
- Contract: unchanged (`Localizer` already has `'vi' | 'en'`).
- Specs: new capability `i18n`. Standards: UX-06 (tone review of copy), MOB (200% text, long English labels), rule 7.
- Size: L (crosses packages). Approved by owner 2026-11-04 (option 1). Admin parts split out per ADR-0013.
