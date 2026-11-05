## Files
- 05-source/shared/schemas/src/{result,parse,ids,question.schema,roster.schema,event.schema,index}.ts
- 05-source/shared/schemas/test/{parse,question,roster,event,types}.test.ts + test/fixtures.ts (replaces skeleton schemas.test.ts)
- 05-source/shared/schemas/package.json, tsconfig.json (zod dependency, include test)
- 05-source/frontend/api-client/src/http/result.ts, 05-source/frontend/content/src/pipeline/result.ts (headers: reuse schemas Result)
- eslint.config.js (branded-id exemption for `05-source/**/src/ids.ts`, TS-02), versions.json (zod), pnpm-lock.yaml
- openspec/changes/server-core/proposal.md (takes over the 11 HTTP contracts), 00-bootstrap/STATE.md (<= 3 lines)

## 1. Core
- [x] 1.1 result.ts, parse.ts, ids.ts
- [x] 1.2 question.schema.ts, roster.schema.ts, event.schema.ts, index.ts
- [x] 1.3 Check: `pnpm check`

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] design · 2026-11-04 · scoped to Result/parse/ids + question/roster/event; HTTP contracts → server-core; Result extracted (rule of three)
- [x] test · 2026-11-04 · parse (poison keys, depth), question (6 kinds + cross-field), roster (NFC, hostile), event (all types, positive-only), types (contract equality); 41 red
- [x] build · 2026-11-04 · Result/parse/ids + question (exactOptional → output == contracts.Question), roster (trim+NFC, strict), event (12 types, positive-only); 43 schema tests, check green (112)
- [ ] verify
- [ ] review
- [ ] ship
