## Files
- 05-source/backend/server/src/core/excel/{read-sheet.ts (new), read-messages-workbook.ts, words-workbook.ts (new), read-words-workbook.ts (new)}
- 05-source/shared/schemas/src/api/admin/{export-words,import-words-preview,import-words-apply}.contract.ts (new), api/admin/index.ts, zh/zh-word.schema.ts (ZH_WORD_MAX 30000)
- 05-source/frontend/api-client/src/endpoints/admin/{export-words,import-words-preview,import-words-apply}.api.ts (new), src/index.ts
- 05-source/backend/server/src/modules/admin/{export-words,import-words-preview,import-words-apply}/{route,service,db}.ts (new), modules/admin/index.ts, modules/public/get-zh-words/db.ts (limit)
- 05-source/database/40-functions/api/apply-word-import.sql (new), 90-tests/api/word-import.test.sql (new)
- 05-source/frontend/app-admin/src/words/{words-excel.tsx (new), words-page.tsx, gaps-panel.tsx}, i18n/{vi,en}.json
- tests: backend/server/test/admin/words-excel.int.test.ts (new), app-admin/test/words-excel.dom.test.ts (new)

## Phase log
- [x] plan · 2026-11-15 · option A: reuse translation import pattern; shared safe xlsx reader
- [x] design · 2026-11-15 · 3 actions × layers, api.apply_word_import(jsonb ≤ 5000), word cap 30 000
- [x] test · 2026-11-15 · SQL word-import (8 checks), server int (export layout, preview new/changed/rejected/duplicate, apply, formula/layout/garbage refused), admin DOM (preview → apply, export rows)
- [x] build · 2026-11-15 · shared safe reader core/excel/read-sheet.ts (translations reuse it), words workbook, 3 actions × layers, api.apply_word_import; public word list read by keyset pages (readView cap 5000 kept), ZH_WORD_MAX 30 000; admin file-io helpers shared
- [x] verify · 2026-11-15 · check 513/513, server 101/101, test:db 144 checks; admin screenshots 1280/390 no overflow; shell 249.4/250
- [x] review · 2026-11-15 · security PASS; fixed Lows: zh escaped on export, export rows must be Chinese characters (apply keeps per-row rejection), apply rate 'reset'
