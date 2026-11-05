## Files
- 05-source/frontend/content/** (src/pipeline/*, src/readers/*, src/importers/*, src/templates.ts, src/worker/*, src/index.ts, test/*), package.json
- 06-testing/40-fixtures/hostile/** (questions CSV/xlsx), 06-testing/40-fixtures/synthetic/questions.csv
- 05-source/frontend/app-classroom/src/features/question-bank/** , src/routes/classroom/{classroom-page.tsx,setup-panel.tsx,classroom.css}, src/i18n/{vi,en}.json, package.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts; versions.json; pnpm-lock.yaml

## 1. Pipeline
- [ ] 1.1 limits, sanitize, CSV reader, xlsx reader, records + result
- [ ] 1.2 question + roster importers, template
- [ ] 1.3 Worker + client
## 2. UI
- [ ] 2.1 question-bank card (count, import preview, save, template)
## 3. Gate
- [ ] 3.1 pnpm check, test:devices (e2e import CSV → count persists), screenshots

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] plan · 2026-11-05 · Worker pipeline + read-excel-file (owner choice) / SheetJS / CSV only
- [x] design · 2026-11-05 · see design.md
- [x] test · 2026-11-05 · CSV reader (quotes, ; tab BOM, unterminated), three formats equal (CSV, CSV;BOM no-diacritics headers, xlsx via fflate fixture), row/column errors, hostile (formula text, control chars, limits, __proto__ header, garbage xlsx), roster + template; red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
