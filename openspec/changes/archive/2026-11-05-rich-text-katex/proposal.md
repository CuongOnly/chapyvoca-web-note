## Why
Math, physics and chemistry questions need formulas (x², √, phân số, \ce{H2O}). Split out of ui-stage-components: the rich-text renderer is what lessons need now.

## Options
1. **KaTeX 0.19 + mhchem, lazy, DOM output (chosen).** In the fixed stack; katex.render builds DOM nodes (no innerHTML), trust:false, size/expand limits; loaded only when a question has TeX.
2. MathJax: heavier, async typesetting, larger fonts.
3. Plain text only: unreadable formulas.

## What Changes
- ui: `splitTex` (pure: text / inline $…$ / display $$…$$, \$ escape) and `renderRichText(el, rt)` (plain → textContent; tex → KaTeX lazy, throwOnError false).
- content importer marks cells containing $…$ as `tex`.
- app: RichText React bridge used by the question card (prompt, options, answer, explanation).
- Size: KaTeX measured in its own size-limit entry (lazy, only for formulas).

## Impact
ui (katex 0.19.0), content (format detection), app-classroom (question card). Standards: SEC-24 (no innerHTML from data, trust false), rule 7 (Vietnamese text around formulas), PERFORMANCE §3 (lazy).
