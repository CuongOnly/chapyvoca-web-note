## Files
- 05-source/database/{20-tables/site-settings.sql,20-tables/admin-audit.sql,30-security/admin-policies.sql,40-functions/app/{is-platform-admin,assert-platform-admin}.sql,40-functions/api/{begin-admin-request,begin-public-request,set-site-setting,reset-site-setting,admin-create-school,admin-log}.sql,50-views/report/{site-settings,site-version,admin-audit,admin-schools}.sql,60-grants/grants.sql,apply-order.json,90-tests/security/admin-only.test.sql}
- 05-source/shared/schemas/src/{settings/registry.ts,index.ts,api/contract.ts,api/index.ts,api/admin/*,api/public/*}
- 05-source/backend/server/src/core/{db/with-request.ts,auth/require-admin.ts,http/{route-from-contract,http-error}.ts,app/{build-app,register-modules}.ts}, src/modules/{admin,public}/**
- 05-source/backend/server/test/admin/admin.int.test.ts, 05-source/shared/testing/src/db/pg-harness.ts (asSuperuser)
- .sqlfluff (reserved word "user")
- Part 2: 05-source/frontend/app-admin/** (separate Vite app under /admin/, 90 KB gzip), .dependency-cruiser.cjs (layer app-admin + rule classroom-not-admin), 05-source/frontend/api-client/src/{index.ts,http/{request,result,error-map}.ts,endpoints/{auth,admin,public}/**}
- Part 3: 05-source/frontend/app-classroom/src/app/{site-settings,site-settings-refresh,site-settings-context}.ts(x), app.tsx, shell-state.ts, main.tsx, app.css, routes/classroom/setup-panel.tsx, test/site-settings.dom.test.ts; storage PreferenceKey siteSettings; tools db:setup-env, admin:bootstrap

## 1. Data + API (part 1)
- [x] 1.1 site settings + append-only admin audit, platform_admin checked IN the database (auth.user role + TOTP), public/admin request contexts
- [x] 1.2 typed settings registry (4 groups, hard caps), 10 contracts, admin/public modules, HttpError
- [x] 1.3 tests: test:db 53 checks; admin.int.test.ts 5 scenarios; pnpm check 342
## 2. Admin app (part 2)
- [x] 2.1 app-admin: sign-in (password → TOTP / enrolment with code), settings form by group, schools + teachers (show enrollment code once), audit
- [x] 2.2 dependency rule classroom-not-admin (pnpm boundaries)
- [x] 2.3 classroom applies public settings: cached copy in IndexedDB (offline), lazy refresh = one version request, settings only when changed; admin defaults for locale/theme/quiet (teacher choice wins, English off → vi), games on/off, maintenance banner

## Phase log
- [x] plan · 2026-11-04 · proposal + spec; owner decisions recorded in ADR-0013 (whole-website scope, ExcelJS on server)
- [x] design · 2026-11-05 · registry + one row per setting; platform_admin verified in SQL; teacher accounts via Better Auth + enrollment code
- [x] test · 2026-11-05 · part 1 (SQL + API)
- [x] build · 2026-11-05 · part 1 merged; part 2 (app-admin) next
- [x] verify · 2026-11-05 · pnpm check 349, test:devices 69, test:db 53 on PostgreSQL 18.6 (chapysync_test), schema applied to ChapySync
- [x] review · 2026-11-05 · security-reviewer PASS (0 High); fixed 2 Medium (audit stores user ids not emails; credential routes rate group reset) + 5 Low (no reissue for admins, compensating delete when school unknown, unknown setting keys refused, ALTER ROLE hidden from server log, bootstrap advisory lock)
- [x] ship · 2026-11-05 · merged in parts; schema applied to ChapySync (PostgreSQL 18.6)
