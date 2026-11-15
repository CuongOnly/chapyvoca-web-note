## Files
- 05-source/shared/schemas/src/zh/zh-pack.schema.ts
- 05-source/shared/schemas/src/index.ts
- 00-bootstrap/30-tools/content/zh-examples-lib.mjs (new)
- 00-bootstrap/30-tools/content/zh-examples.mjs (new)
- 00-bootstrap/30-tools/content/zh-examples-lib.d.mts (new), zh-packs-lib.d.mts
- 00-bootstrap/30-tools/content/zh-packs-lib.mjs
- 00-bootstrap/30-tools/content/zh-packs.mjs
- package.json (script content:zh-examples)
- 05-source/frontend/content/src/zh/{zh-model.ts,load-pack.ts,index.ts}
- 05-source/frontend/content/test/zh-content.test.ts
- 06-testing/60-repo-gates/zh-packs.test.ts
- 06-testing/20-e2e/zh-learning.e2e.devices.test.ts
- 05-source/frontend/app-classroom/public/packs/zh/vocab-*-e*.json (generated), manifest.json
- 05-source/frontend/app-classroom/src/routes/review/review-page.tsx
- 05-source/frontend/app-classroom/src/routes/home/board-data.ts
- 05-source/frontend/app-classroom/vite.config.ts (zh-packs cache 120 → 160 entries: +41 example packs)

## Tasks
- [x] 1 schema + manifest kind
- [x] 2 build lib + regenerate packs (`pnpm content:zh-examples`)
- [x] 3 content loader examples/examplesPart
- [x] 4 app switches to examples pack
- [x] 5 checks: `pnpm check`, gate zh-packs, e2e word card

## Phase log
- [x] plan · 2026-11-14 · option A: pre-split examples packs `-eN`, O(1) lookup, reuse parseExamples
- [x] design · 2026-11-14 · schema + build lib + loader + 3 app call sites
- [x] test · 2026-11-14 · gate (rows = parser output, hit, tag, Zod, sha) + loader (O(1), one fetch per chunk) — red first
- [x] build · 2026-11-14 · 41 packs, 22 420 examples (452 without exact hit); review + home board use examples(); word card keeps detail (usage)
- [x] verify · 2026-11-14 · pnpm check 491/491, shell 249.8/250, zh 26.7/120; e2e zh-learning 9/9, zh-games 7/7; spec:validate, docs:check
- [x] review · 2026-11-14 · security PASS (fixed Low: tool checks manifest names; Info: part guard); perf PASS after fixes: largest -e pack parse+Zod+Map 2.9 ms median on dev CPU (~17 ms at 6× ≪ 50 ms long task, no Worker needed), next-card prefetch at idle, examples LRU cap 4, gate: pack files ≤ 160 offline entries; shell 249.9/250
