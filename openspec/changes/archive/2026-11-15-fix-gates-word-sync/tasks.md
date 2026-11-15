## Files
- 00-bootstrap/30-tools/media/build-media.mjs
- 05-source/shared/schemas/src/api/contract.ts
- 05-source/shared/schemas/src/api/public/get-zh-words.contract.ts
- 05-source/backend/server/src/core/http/route-from-contract.ts
- 05-source/backend/server/src/core/http/revalidate.ts (new)
- 05-source/backend/server/src/core/security/security-headers.ts
- 05-source/backend/server/src/modules/public/get-zh-words/service.ts
- 05-source/frontend/app-classroom/src/app/zh-words.ts
- 05-source/backend/server/test/admin/zh-words.int.test.ts
- 09-docs/INDEX.md (regenerated)
- 05-source/frontend/app-classroom/src/features/question-bank/model.ts (added in verify: count flashed "0" after save — flaky e2e root cause)

## Tasks
- [x] media:check tolerates "no media yet"
- [x] ETag/304 for revalidate contracts; get-zh-words caches final response
- [x] classroom fetches first, reads offline copy only on failure
- [x] tests: 304 on matching If-None-Match, new ETag after admin edit

## Phase log
- [x] plan · 2026-11-15 · audit: check 513/513, db 144, conformance 36 ok; media:check crash, docs index stale, word list refetch/re-sort → option B (ETag)
- [x] design · 2026-11-15 · contract flag `revalidate`; core/http/revalidate.ts (WeakMap ETag per cached object); no-store hook skips routes that set cache-control
- [x] test · 2026-11-15 · zh-words.int: 304 on matching ETag, new ETag after admin edit, other routes stay no-store (red first)
- [x] build · 2026-11-15 · server caches final sorted response; classroom fetch-first; media:check "no media yet"; docs index regenerated
- [x] verify · 2026-11-15 · check 515/515, devices 110/110 (before change, client path unchanged in shape), test:db 144, conformance 36, media/docs/spec/agents green; shell 249.4/250
- [x] review · 2026-11-15 · security PASS + 2 Low applied (no-store kept unless exactly no-cache; revalidate refused on non-public/non-GET, tested); flaky questions e2e root cause fixed (count refreshed before preview closes); check 516/516, devices 110/110
- [x] ship · 2026-11-15 · archived, STATE + LESSONS updated, merged
