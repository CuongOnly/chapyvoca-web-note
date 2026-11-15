## Files
- 05-source/frontend/content/src/zh/{phrase-tokens.ts (new, moved from practice), speech.ts}
- 05-source/frontend/app-classroom/src/routes/practice/{translate-model.ts, answer-tiles.tsx}, test/translate-model.test.ts
- 00-bootstrap/30-tools/content/{zh-gaps-lib.mjs, zh-gaps-lib.d.mts, zh-gaps.mjs} (new), package.json (content:zh-gaps)
- 05-source/shared/schemas/src/zh/zh-gaps.schema.ts (new, subpath export) + schemas/package.json
- 05-source/frontend/app-admin/public/data/zh-gaps.json (generated)
- 05-source/frontend/app-admin/src/words/{gaps-panel.tsx (new), gaps-model.ts (new), words-page.tsx}, i18n/{vi,en}.json, admin.css
- 06-testing/60-repo-gates/zh-gaps.test.ts (new), 05-source/frontend/app-admin/test/gaps.dom.test.ts (new)

## Phase log
- [x] plan · 2026-11-14 · option A: build-time gap list (admin-only static file), save via existing admin word API
- [x] design · 2026-11-14 · rows [zh, pinyin, hanViet, wordType, meaning, freq, exZh, exPinyin, exVi]; Hán Việt per char from vocab
- [x] test · 2026-11-14 · gate zh-gaps (phrases by authored pinyin, incomplete entries, Hán Việt per char, Zod) + admin DOM (hide saved, filter, fill form, Result on bad file) — red first
- [x] build · 2026-11-14 · pnpm content:zh-gaps → 22 875 entries from 28 920 sentences (3.6 MB, gzip 1.5 MB, admin-only); phraseTokens moved to content (shared with tiles); schemas stay barrel-only (subpath exports removed — AGENTS rule)
- [x] verify · 2026-11-14 · check 508/508; admin screenshots 1280/390 no overflow; translate e2e 3/3; shell 249.2/250
- [x] review · 2026-11-14 · no accounts/sessions/runtime-lib change → security/perf reviewers not required (admin-only static data, no S1)
