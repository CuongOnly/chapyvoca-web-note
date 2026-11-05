## Files
- 05-source/frontend/ui/{package.json,src/rich-text/split.ts,src/rich-text/render.ts,src/index.ts,test/rich-text.dom.test.ts}
- 05-source/frontend/content/src/importers/questions.importer.ts, test/import.test.ts
- 05-source/frontend/app-classroom/src/features/lesson-run/{rich-text.tsx,question-card.tsx}
- .size-limit.json, package.json (size script), 00-bootstrap/30-tools/web/js-budget.mjs (bổ sung: size-limit bundle lại chunk lười nên đếm cả KaTeX tuỳ chọn; đo từng chunk đã build thay thế mục "web app"), versions.json, pnpm-lock.yaml, 06-testing/40-fixtures/synthetic/questions-tex.csv, 06-testing/20-e2e/classroom.e2e.devices.test.ts, 06-testing/20-e2e/questions.e2e.devices.test.ts (tách: file e2e vượt 300 dòng)
- openspec/changes/ui-stage-components/proposal.md (note the split)

## 1. Render
- [x] 1.1 splitTex + renderRichText (hostile tests)
## 2. Wiring
- [x] 2.1 importer detects tex; question card uses RichText
## 3. Gate
- [x] 3.1 pnpm check, test:devices (e2e: tex question renders .katex), screenshot

## Phase log
- [x] plan · 2026-11-05 · KaTeX lazy DOM (chosen) / MathJax / plain; split out of ui-stage-components
- [x] design · 2026-11-05 · see design.md
- [x] test · 2026-11-05 · splitTex (inline, display, escaped $, unmatched $), plain = text nodes only, tex → .katex incl. mhchem, hostile href / <script> / <img> create nothing; red
- [x] build · 2026-11-05 · splitTex, renderRichText (KaTeX + mhchem lazy, trust:false, limits, DOM output, \displaystyle inline for projection), importer marks $…$ cells as tex, RichText React bridge in the question card (prompt, options, answer, explanation); js-budget gate replaces the re-bundling web app size entry
- [x] verify · 2026-11-05 · pnpm check 278/278 (JS 192.2 KB/250; katex 77.1 KB/100 lazy), test:devices 67/67 (e2e: TeX question renders ≥ 5 .katex, no a/script); screenshot presenting
- [x] review · 2026-11-05 · self-review (subagents rate-limited): no innerHTML (katex.render builds DOM), trust:false blocks \href/\url/\html*, maxSize/maxExpand bound expansion bombs, text outside $…$ via text nodes, plain questions never load KaTeX. FOLLOW-UP: rerun security reviewer
- [x] ship · 2026-11-05 · archived
