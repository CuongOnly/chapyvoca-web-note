## Files
- 05-source/database/{20-tables/i18n-messages.sql,30-security/i18n-policies.sql,40-functions/maint/publish-code-messages.sql,40-functions/api/{set-message-en,apply-message-import}.sql,50-views/report/{i18n-messages,i18n-published,i18n-version,public-version}.sql,60-grants/grants.sql,apply-order.json,90-tests/api/translations.test.sql}
- 05-source/shared/schemas/src/{i18n/message-check.ts,index.ts,api/contract.ts (binary, error.file.invalid),api/admin/{get-messages,set-message-en,export-messages,import-messages-preview,import-messages-apply}.contract.ts,api/public/{get-i18n,get-public-version}.contract.ts}
- 05-source/backend/server/src/core/excel/{messages-workbook,read-messages-workbook}.ts, core/http/route-from-contract.ts (binary), core/db/read-view.ts (cap 5000), modules/admin/{get-messages,set-message-en,export-messages,import-messages-preview,import-messages-apply}/**, modules/public/{get-i18n,get-public-version}/**
- 05-source/backend/server/test/admin/translations.int.test.ts; package.json (exceljs 4.4.0, fflate 0.8.3)
- 05-source/frontend/api-client/src/endpoints/{admin,public}/** (export-messages = Blob download)
- 05-source/frontend/app-admin/src/translations/{translations-page,message-row,import-panel}.tsx, app.tsx, i18n/{vi,en}.json, admin.css
- 05-source/frontend/app-classroom/src/app/{site-settings,site-settings-refresh,site-settings-context,shell-context}.ts(x), app.tsx, main.tsx; storage PreferenceKey i18nOverrides
- 00-bootstrap/30-tools/i18n/{catalog,extract,publish}.mjs, 00-bootstrap/30-tools/db/setup-env.mjs (MAINT_DATABASE_URL); package.json (i18n:publish); 05-source/database/70-migrations/V0001__i18n-deploy-policy.sql; design.md

## 1. Catalog
- [x] 1.1 app.i18n_messages + publish on deploy (new keys appear; removed keys → obsolete; translations never overwritten), admin-only writes, public published view + version
## 2. Server
- [x] 2.1 list/filter/search + progress, set English (placeholder/HTML/formula check shared with UI), export .xlsx (missing/all), import preview (per-row reasons) + apply in one transaction
- [x] 2.2 hostile files refused before any write: > 2 MB, zip bomb (declared size > 20 MB / > 200 entries), not xlsx, formulas, wrong layout, > 5000 rows
## 3. Clients
- [x] 3.1 admin Translations tab (progress, filters, inline English, export, import preview → apply)
- [x] 3.2 classroom applies published English over bundled dictionaries (cached, offline, one version request)

## Phase log
- [x] plan · 2026-11-04 · proposal + spec (ADR-0013)
- [x] design · 2026-11-05 · DB catalog + ExcelJS on server; shared translation check; binary contracts
- [x] test · 2026-11-05 · test:db 60 checks; translations.int.test.ts 5 scenarios incl. hostile files; classroom dom tests
- [x] build · 2026-11-05 · catalog 234 keys (duplicate game titles merged)
- [x] verify · 2026-11-05 · pnpm check 355, test:devices 69, sqlfluff clean, pnpm audit: no high/critical (exceljs → uuid moderate, not used path)
- [x] review · 2026-11-05 · security-reviewer PASS; fixed Medium (zip-bomb guard now counts real streamed bytes, forged-header test) + Lows (deploy RLS by login role via V0001, one 2 MB limit with route bodyLimit, school checked before account creation, fflate pinned)
- [x] ship · 2026-11-05 · merged; catalog published to ChapySync
