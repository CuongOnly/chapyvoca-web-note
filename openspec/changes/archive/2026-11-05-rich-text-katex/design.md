## Interfaces
- ui/src/rich-text/split.ts: `splitTex(text): readonly Segment[]`, Segment = { kind: "text" | "inline" | "display"; value: string }
- ui/src/rich-text/render.ts: `renderRichText(el, rt): Promise<void>` (replaceChildren; KaTeX via dynamic import of katex + katex/contrib/mhchem + katex.min.css; options { trust: false, throwOnError: false, strict: "ignore", maxSize: 10, maxExpand: 200, output: "htmlAndMathml" })
- content: questions importer `text()` → format "tex" when /\$[^$]+\$/ matches
- app: features/lesson-run/rich-text.tsx `<RichText value={rt} />` (span + effect)
## Budget
KaTeX JS + CSS lazy (separate size entry ≤ 100 KB gzip); fonts precached by the PWA.
