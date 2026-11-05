## Files
- 05-source/frontend/ui/src/tokens/{tokens.json,tokens.ts,tokens.css,contrast.ts}, 05-source/frontend/ui/src/themes/theme.ts
- 05-source/frontend/ui/src/styles/base.css, 05-source/frontend/ui/src/index.ts, 05-source/frontend/ui/package.json (exports css)
- 05-source/frontend/ui/test/{contrast,tokens}.test.ts, 05-source/frontend/ui/test/theme.dom.test.ts
- 05-source/frontend/ui/demo/console-kit.html
- 00-bootstrap/30-tools/ui/build-tokens.mjs, 06-testing/60-repo-gates/tokens-check.test.ts
- 06-testing/50-devices/console-kit.devices.test.ts, vitest.config.ts (project `devices`), package.json (tokens:*, test, test:devices, check)
- .github/workflows/ci.yml (playwright chromium + test:devices), versions.json (@playwright/test already pinned)
- openspec/changes/ui-stage-components/** (split-out stub), 00-bootstrap/STATE.md (<= 3 lines)

## 1. Tokens + themes
- [ ] 1.1 tokens.json (5 themes + dark, space, radius, motion, ease, font, targets); build-tokens.mjs + tokens:check
- [ ] 1.2 tokens.ts, contrast.ts, theme.ts; export from index.ts
- [ ] 1.3 Check: `pnpm test` (contrast, tokens, theme) + `pnpm tokens:check`

## 2. Console primitives + devices
- [ ] 2.1 base.css; package exports for CSS
- [ ] 2.2 demo/console-kit.html; devices test (14 viewports); vitest project `devices`; CI step
- [ ] 2.3 Check: `pnpm check` && `pnpm test:devices`

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] design · 2026-11-04 · rescoped to tokens/themes/console primitives (stage components → ui-stage-components); JSON → CSS generator, WCAG contrast test, 14-viewport device test
- [x] test · 2026-11-04 · ui contrast/tokens/theme tests, tokens-check gate, 16 Playwright device tests (14 viewports + quiet + OS reduced); all red (modules + demo missing)
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
