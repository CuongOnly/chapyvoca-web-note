## Files
- 05-source/frontend/ui/{package.json,src/rich-text/split.ts,src/rich-text/render.ts,src/index.ts,test/rich-text.dom.test.ts}
- 05-source/frontend/content/src/importers/questions.importer.ts, test/import.test.ts
- 05-source/frontend/app-classroom/src/features/lesson-run/{rich-text.tsx,question-card.tsx}
- .size-limit.json, versions.json, pnpm-lock.yaml, 06-testing/40-fixtures/synthetic/questions-tex.csv, 06-testing/20-e2e/classroom.e2e.devices.test.ts
- openspec/changes/ui-stage-components/proposal.md (note the split)

## 1. Render
- [ ] 1.1 splitTex + renderRichText (hostile tests)
## 2. Wiring
- [ ] 2.1 importer detects tex; question card uses RichText
## 3. Gate
- [ ] 3.1 pnpm check, test:devices (e2e: tex question renders .katex), screenshot

## Phase log
- [x] plan · 2026-11-05 · KaTeX lazy DOM (chosen) / MathJax / plain; split out of ui-stage-components
- [x] design · 2026-11-05 · see design.md
- [x] test · 2026-11-05 · splitTex (inline, display, escaped $, unmatched $), plain = text nodes only, tex → .katex incl. mhchem, hostile href / <script> / <img> create nothing; red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
