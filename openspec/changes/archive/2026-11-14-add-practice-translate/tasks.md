## Files
- 05-source/frontend/app-classroom/src/routes/practice/* (new)
- 05-source/frontend/app-classroom/src/app/{router.tsx,app.tsx}
- 05-source/frontend/app-classroom/src/routes/site/site-nav.ts
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json (site.learn.translate)
- 05-source/frontend/app-classroom/vite.config.ts (chunk zone-practice)
- 05-source/frontend/app-classroom/src/routes/shared/zone-t.ts (new), routes/learn/hsk-note.tsx, routes/learn/i18n/{vi,en}.json (hsk3.* moved out of the shell)
- 05-source/shared/schemas/package.json (subpath export)
- 05-source/frontend/storage/src/preferences/preferences.ts (key)
- 05-source/shared/schemas/src/zh/practice-settings.schema.ts (new), 05-source/shared/schemas/src/index.ts
- 05-source/frontend/app-classroom/test/translate-model.test.ts (new)
- 06-testing/20-e2e/translate.e2e.devices.test.ts (new)

## Phase log
- [x] plan · 2026-11-14 · option A: lazy /luyen-dich, page-only i18n catalog (shell 249.9/250), settings in preferences
- [x] design · 2026-11-14 · model (diff, tiles, repeat queue, tone grading) + settings + 3 answer modes
- [x] test · 2026-11-14 · model unit (diff, phraseTokens, tiles, repeat queue, tones, grading) + e2e (typing 1/2·2/2 → done, char tiles, 360 px) — red first
- [x] build · 2026-11-14 · /luyen-dich: 3 modes, timer, repeats, settings dialog (prefs "practiceSettings", schema in @classplay/schemas), page-only i18n; phrase tiles from authored pinyin (lexicon lacks 练习/听力), lazy defaults (chunk init order)
- [x] verify · 2026-11-14 · pnpm check 501/501; devices 110/110; screenshots 1280/390 no overflow, no page error; shell 250.0/250 (schema moved to zone chunk), zh 35.6/120
- [x] review · 2026-11-14 · security PASS (Low fixed: typed input maxLength 80); perf no blocker, fixed: one shared IndexedDB store, schema via subpath (not in barrel), own chunk zone-practice (home no longer downloads it), countdown inside TimerBar from a deadline (card not re-rendered each second); shell headroom: hsk3.* strings moved to learn/i18n via shared useZoneT → shell 249.1/250, zone 37.9/120; check 501/501, devices 110/110 (questions import flaked once under load, 4/4 alone)
