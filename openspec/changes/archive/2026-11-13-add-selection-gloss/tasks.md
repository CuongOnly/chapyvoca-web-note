## Files
- content/src/zh/{align-pinyin.ts, pinyin-of.ts (charReadings), speech.ts (exports)}
- app-classroom/src/routes/shared/{selection-model.ts, selection-gloss.tsx, glossed.tsx (span role=button), test/selection-model.test.ts}; routes/learn/{text-views.tsx, speaking-view.tsx, learn.css}; routes/careers/career-lesson.tsx; i18n; vite.config.ts (zone-learn)
- 06-testing/60-repo-gates/zh-pinyin-align.test.ts, 06-testing/20-e2e/selection-gloss.e2e.devices.test.ts, 09-docs/content/zh-pinyin-audit.md

## Phase log
- [x] plan · 2026-11-13 · accuracy only from authored data + dictionary; no machine translation
- [x] design · 2026-11-13 · per-character alignment of authored pinyin with backtracking; glossary > dictionary > "none"
- [x] test · 2026-11-13 · unit 7 (joined pinyin, polyphones, digits, erhua, apostrophe, refusal of wrong pinyin, glossary priority); repo gate (ratchet 223); e2e 3
- [x] build · 2026-11-13 · found real data issues: 223/6,509 source pinyin errors, dictionary covers 65.8% of characters → audit doc
- [x] verify · 2026-11-13 · pnpm check 476, devices 106, js-budget shell 247.4/250 · zone 24.2/120, screenshots 1280/390
- [x] review · 2026-11-13 · client-only, no new endpoints/storage/libraries; listeners released on unmount; per-line alignment cached
- [ ] follow-up · owner: fix the 223 pinyin errors; choose how to fill the dictionary (admin entries / licensed dictionary); move i18n strings out of the shell chunk
- [x] ship · 2026-11-13 · merged
