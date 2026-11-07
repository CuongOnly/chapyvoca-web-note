## Files
- 05-source/shared/schemas/src/zh/zh-pack.schema.ts, src/index.ts
- 05-source/frontend/content/src/zh/{index,load-pack,zh-model,text}.ts, test/zh-content.test.ts, package.json
- 00-bootstrap/30-tools/content/{zh-packs.mjs,zh-packs-lib.mjs,zh-packs-lib.d.mts,zh-export.py}; package.json (content:zh)
- 05-source/frontend/app-classroom/public/packs/zh/** (generated), vite.config.ts (runtime cache)
- 06-testing/60-repo-gates/zh-packs.test.ts
- 01-design/10-architecture/decisions/ADR-0015-chinese-learning-zone.md

## 1. Content
- [x] 1.1 schemas + pack builder + generated packs
- [x] 1.2 loader (Zod, size limit, LRU, Result) + text helpers
## 2. Checks
- [x] 2.1 unit (loader hostile cases, examples, search) + repo gate (totals, sha256, every pack via Zod)

## Phase log
- [x] plan · 2026-11-06 · static packs chosen (owner plan approved)
- [x] design · 2026-11-06 · index + detail chunks of 500
- [x] test · 2026-11-06
- [x] build · 2026-11-06
- [x] verify · 2026-11-06 · pnpm check 386; repo gate: totals 12,567/6,500/519/1, sha256 + parseWith on all 77 packs
- [x] review · 2026-11-06 · security PASS; Lows fixed (SW rule same-origin + 200 only + 30-day max age, Content-Length early reject, regex line cap, SEC IDs, gate uses parseWith)
- [x] ship · 2026-11-06 · merged
