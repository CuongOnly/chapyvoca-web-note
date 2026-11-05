## Files
- 05-source/frontend/app-classroom/src/features/class-roster/{index.ts,model.ts,use-classes.ts,view.tsx,form.tsx,test/model.test.ts,test/view.dom.test.tsx} (new)
- 05-source/frontend/app-classroom/src/app/repos.ts (new)
- 05-source/frontend/app-classroom/src/routes/classroom/{classroom-page.tsx,setup-panel.tsx,classroom.css}
- 05-source/frontend/app-classroom/src/i18n/{vi,en}.json
- 06-testing/20-e2e/classroom.e2e.devices.test.ts

## 1. Model
- [ ] 1.1 parseNames, buildClass, toRoster
## 2. UI
- [ ] 2.1 use-classes hook, form, card; app/repos.ts
- [ ] 2.2 wire into classroom page + setup panel; i18n vi/en
## 3. Gate
- [ ] 3.1 `pnpm check` + `pnpm test:devices` green (e2e: create class, reload, still selected)

## Phase log
- [x] plan · 2026-11-05 · paste-a-list editor (chosen) / row form / wait for Excel import
- [x] design · 2026-11-05 · pure model + hook + card/form, appRepos singleton, StudentPublic roster to host
- [x] test · 2026-11-05 · model (parse bullets/blank, duplicate given names, limits, even teams, StudentPublic roster) + e2e (create, reload keeps class, invalid list); red
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
