## Files
- 00-bootstrap/30-tools/content/{zh-practice-lib.mjs, zh-practice-lib.d.mts, zh-practice.mjs, zh-packs.mjs, zh-packs-lib.mjs, zh-packs-lib.d.mts}, package.json (content:zh-practice)
- 05-source/frontend/app-classroom/public/packs/zh/practice-*.json + manifest.json (generated)
- 05-source/shared/schemas/src/zh/{zh-pack.schema,practice-settings.schema}.ts, settings/registry.ts, index.ts
- 05-source/frontend/content/src/zh/{load-pack,index}.ts
- 05-source/frontend/storage/src/preferences/preferences.ts
- 05-source/frontend/app-classroom/src/routes/practice/{translate-source,practice-progress,translate-page}.ts(x), practice.css, i18n/{vi,en}.json
- 05-source/frontend/app-admin/src/settings/setting-field.tsx, i18n/{vi,en}.json
- 06-testing/60-repo-gates/{zh-practice,zh-packs}.test.ts, 06-testing/20-e2e/translate.e2e.devices.test.ts

## Phase log
- [x] plan · 2026-11-15 · data audit done (see proposal); option B; next: design (content pipeline + client cursor + admin site setting); then add-admin-domain (admin.chapyvoca.io.vn, email+password+2FA)
- [x] design · 2026-11-15 · practice packs per source+level (2000-row chunks, cleaned, easy→hard by Han count then not-yet-learned chars); client cursor in prefs; admin settings content.practiceOrder/SessionSize/MaxChars
- [x] test · 2026-11-15 · repo gate zh-practice (builder rules + on-disk order/dup/empty/sha); e2e: first session 1–10 ascending length, "again" → 11–20
- [x] build · 2026-11-15 · 19 packs (6 478 sentences, 19 302 examples; removed 22 + ~170 bad/dup rows); progress saved when a session ends; level done → "Lên HSK n" / "Luyện lại từ đầu"
- [x] verify · 2026-11-15 · check 534/534, translate e2e 3/3, screenshots 1280/390 no overflow; shell 249.6/250
- [x] review · 2026-11-15 · perf: no blocker; applied 1000-row chunks (151 packs; PWA maxEntries 160 → 200, gate ≤ 190), total from manifest (no chunk fetched just to count); shell 249.6/250 noted (3 settings in the shell registry); full devices 110/110
- [x] ship · 2026-11-15 · archived, merged
