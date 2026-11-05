## Files
- 05-source/frontend/ui/src/tokens/{tokens.json,tokens.ts,tokens.css,contrast.ts}, 05-source/frontend/ui/src/themes/theme.ts
- 05-source/frontend/ui/src/styles/base.css, 05-source/frontend/ui/src/index.ts, 05-source/frontend/ui/package.json (exports css)
- 05-source/frontend/ui/test/{contrast,tokens}.test.ts, 05-source/frontend/ui/test/theme.dom.test.ts
- 05-source/frontend/ui/demo/console-kit.html
- 00-bootstrap/30-tools/ui/build-tokens.mjs, 06-testing/60-repo-gates/tokens-check.test.ts, 05-source/frontend/ui/src/tokens/tokens.generated.ts (generated typed literals), 05-source/frontend/ui/tsconfig.json (include test), eslint.config.js (object-injection off in tests only)
- 06-testing/50-devices/console-kit.devices.test.ts, vitest.config.ts (project `devices`), package.json (tokens:*, test, test:devices, check)
- .github/workflows/ci.yml (playwright chromium + test:devices), versions.json (@playwright/test already pinned)
- openspec/changes/ui-stage-components/** (split-out stub), 00-bootstrap/STATE.md (<= 3 lines)

## 1. Tokens + themes
- [x] 1.1 tokens.json (5 themes + dark, space, radius, motion, ease, font, targets); build-tokens.mjs + tokens:check
- [x] 1.2 tokens.ts, contrast.ts, theme.ts; export from index.ts
- [x] 1.3 Check: `pnpm test` (contrast, tokens, theme) + `pnpm tokens:check`

## 2. Console primitives + devices
- [x] 2.1 base.css; package exports for CSS
- [x] 2.2 demo/console-kit.html; devices test (14 viewports); vitest project `devices`; CI step
- [x] 2.3 Check: `pnpm check` && `pnpm test:devices`

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] design · 2026-11-04 · rescoped to tokens/themes/console primitives (stage components → ui-stage-components); JSON → CSS generator, WCAG contrast test, 14-viewport device test
- [x] test · 2026-11-04 · ui contrast/tokens/theme tests, tokens-check gate, 16 Playwright device tests (14 viewports + quiet + OS reduced); all red (modules + demo missing)
- [x] build · 2026-11-04 · tokens.json → tokens.css + tokens.generated.ts, 5 themes + dark all pass WCAG on first try, base.css 2.26 KB gzip (both files), demo + 16 device tests green; screenshots 1280/1920/320/dark checked
- [x] verify · 2026-11-04 · fresh clone + frozen install: check green (44 tests), test:devices 16/16, spec:validate, agents:check; CSS 2.26 KB gzip
- [x] review · 2026-11-04 · perf-reviewer PASS; LOW#2 fixed (color-mix hover behind @supports — var() inside makes it unset on old browsers); ui only, no accounts/server → no security-reviewer

## Accepted LOW findings (follow-ups)
- LOW | ui/src/styles/base.css (.cp-card, body) | PERFORMANCE §3 | color-mix() shadow/border are static paint; never animate them; add --shadow-card token when stage components land. Static color-mix (non-hover) also has no fallback on old engines → re-check on the real smart-board browser (STATE open risk: hardware unknown)
- LOW | build-tokens.mjs | PERFORMANCE §8 | preschool/g1-2 blocks repeat :root (~150 B gzip) → merge selectors later
- [ ] ship
