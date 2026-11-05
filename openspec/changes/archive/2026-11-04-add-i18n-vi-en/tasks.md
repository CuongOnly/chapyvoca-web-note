## Files
- 05-source/frontend/engine-kit/src/i18n/{dictionary,format-message,localizer,intl-format,locale-store,document-locale}.ts
- 05-source/frontend/engine-kit/src/index.ts (export i18n only; other skeleton exports stay for engine-core)
- 05-source/frontend/engine-kit/test/i18n/{localizer,format-message,intl-format,locale-store}.test.ts, document-locale.dom.test.ts, localizer.property.test.ts
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json
- 05-source/frontend/games/_template/src/i18n/en.json, 05-source/frontend/games/magic-wheel/src/i18n/en.json
- 00-bootstrap/30-tools/i18n/{check,extract}.mjs, 06-testing/60-repo-gates/i18n-check.test.ts
- 06-testing/40-fixtures/hostile/i18n/** (vi/en pairs with missing key, param mismatch, empty en)
- package.json (scripts i18n:check, i18n:extract; check includes i18n:check), .gitignore (i18n-catalog.json), .size-limit.json (i18n ≤ 2 KB)
- 00-bootstrap/30-tools/i18n/dictionaries.mjs (shared by check + extract)
- 00-bootstrap/STATE.md (<= 3 lines)

## 1. Core (engine-kit)
- [x] 1.1 dictionary.ts + format-message.ts (params, `.one/.other` plural)
- [x] 1.2 localizer.ts (layers + fallback en → vi → key, onMissing once per key)
- [x] 1.3 intl-format.ts, locale-store.ts, document-locale.ts; export from index.ts
- [x] 1.4 Check: `pnpm test` (i18n tests green) && `pnpm size`

## 2. Dictionaries + gate
- [x] 2.1 shell vi/en, game en.json files
- [x] 2.2 tools/i18n/check.mjs + extract.mjs; scripts; add `pnpm i18n:check` to `pnpm check`
- [x] 2.3 Check: `pnpm check` green; hostile fixtures make `i18n:check` fail naming file + key

## Phase log
- [x] plan · 2026-11-04 · proposal + spec `i18n` (option 1: own localizer); owner approved + asked for admin translation manager → split out (ADR-0013)
- [x] design · 2026-11-04 · 6 engine-kit i18n modules, check/extract tools, shell+game dictionaries; locale persisted via injected port (SEC-12)
- [x] test · 2026-11-04 · 7 engine-kit i18n test files (unit, dom, property) + i18n-check gate test with hostile fixtures; all red (modules missing)
- [x] build · 2026-11-04 · 6 modules (824 B gzip), check/extract tools, shell+game dictionaries; property test caught prototype-key bug (fixed); pnpm check green 26/26
- [x] verify · 2026-11-04 · fresh clone + frozen install: check green (26 tests), i18n:check, spec:validate, agents:check; size i18n 824 B
- [x] review · 2026-11-04 · perf-reviewer PASS; LOW#1 fixed (formatMessage fast path, no Map per call); no accounts/server touched → no security-reviewer

## Accepted LOW findings (follow-ups)
- LOW | engine-kit/src/i18n/localizer.ts:40 | ALG-12 | plural keys build 1–2 strings per call → games call t() when data changes, never per frame (add to games/AGENTS.md in engine-core); revisit with perf:smoke
- [ ] ship
