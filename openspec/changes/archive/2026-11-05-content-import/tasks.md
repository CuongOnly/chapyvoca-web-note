## Files
- 05-source/frontend/content/** (src/pipeline/*, src/readers/*, src/importers/*, src/templates.ts, src/worker/*, src/index.ts, test/*), package.json
- 06-testing/40-fixtures/hostile/** (questions CSV/xlsx), 06-testing/40-fixtures/synthetic/questions.csv
- 05-source/frontend/app-classroom/src/features/question-bank/** , src/routes/classroom/{classroom-page.tsx,setup-panel.tsx,classroom.css}, src/i18n/{vi,en}.json, package.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts; versions.json; pnpm-lock.yaml

## 1. Pipeline
- [x] 1.1 limits, sanitize, CSV reader, xlsx reader, records + result
- [x] 1.2 question + roster importers, template
- [x] 1.3 Worker + client
## 2. UI
- [x] 2.1 question-bank card (count, import preview, save, template)
## 3. Gate
- [x] 3.1 pnpm check, test:devices (e2e import CSV → count persists), screenshots

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] plan · 2026-11-05 · Worker pipeline + read-excel-file (owner choice) / SheetJS / CSV only
- [x] design · 2026-11-05 · see design.md
- [x] test · 2026-11-05 · CSV reader (quotes, ; tab BOM, unterminated), three formats equal (CSV, CSV;BOM no-diacritics headers, xlsx via fflate fixture), row/column errors, hostile (formula text, control chars, limits, __proto__ header, garbage xlsx), roster + template; red
- [x] build · 2026-11-05 · limits, sanitize (NFC, control chars), CSV Scanner (BOM, ; , tab, quotes), xlsx via read-excel-file + zip-directory size guard (fflate), Map-based records with Vietnamese aliases, question + roster importers, CSV template, Worker + client (timeout, terminate); question-bank card (count, subject default, preview with row errors, save, template); shared app/download; select width fix at 320 px @200%
- [x] verify · 2026-11-05 · pnpm check 270/270 (web app 199.4 KB/250, reader only in the Worker chunk), test:devices 65/65 (e2e: import CSV → preview 3 valid + row 5 error → save → reload keeps 3; fake .xlsx → friendly error); screenshot of the preview
- [x] review · 2026-11-05 · self-review (subagents rate-limited), riskiest input path: size checked before reading (UI + Worker), rows/cols/cell limits before objects, zip bomb guard from the zip directory (added + test), Map records (no prototype keys), every row through Zod strict schemas, formulas stay text, Worker message shape checked, Worker terminated on finish/timeout. Residual: declared zip sizes can lie → Worker isolation + 20 s timeout bound the damage. FOLLOW-UP: rerun security reviewer
- [x] ship · 2026-11-05 · archived
