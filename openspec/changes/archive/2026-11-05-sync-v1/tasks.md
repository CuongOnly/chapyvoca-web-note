## Files
- 05-source/frontend/storage/src/{ports/sync-repo.ts,ports/repos.ts,memory/{sync.memory,repos.memory}.ts,dexie/{db,sync.dexie,repos.dexie}.ts,index.ts}, test/repo.contract.test.ts (Dexie v2: lessons, links)
- 05-source/database/{50-views/report/class-roster.sql,70-migrations/V0002__client-keys.sql,40-functions/api/{create-class,start-session}.sql,apply-order.json,90-tests/api/{import-roster,start-session}.test.sql}; contracts create-class/start-session (clientKey); server db.ts for both
- 05-source/shared/schemas/src/api/classes/{get-class-roster.contract.ts,index.ts}; 05-source/backend/server/src/modules/classes/{get-class-roster/**,index.ts}
- 05-source/frontend/api-client/src/{index.ts,http/retry.ts,sync/{outbox,class-link,to-server-event}.ts,endpoints/{classes,sessions,reports,health}/**} (removed unused skeletons sync/outbox-scheduler.ts, http/single-flight.ts)
- 05-source/frontend/app-classroom/src/{features/cloud-sync/{index,view,sign-in-form}.ts(x),features/class-roster/model.ts,routes/classroom/{use-game.ts,classroom-page.tsx,setup-panel.tsx,classroom.css},i18n/{vi,en}.json}, vite.config.ts (dev proxy /api)
- 05-source/backend/server/test/sync/outbox.int.test.ts; server package.json (dev deps api-client, storage)

## 1. Local data
- [x] 1.1 lesson → class link recorded at the first event of a lesson; class link table (server ids for class, sessions, students by code, teams by name)
## 2. Server
- [x] 2.1 get-class-roster (teacher of the class only) for id mapping
## 3. Sync engine
- [x] 3.1 outbox: unsynced oldest first, per lesson → ensure class (create + roster in chunks of 80, upsert) → server session → batches per device; full-jitter retry; mark synced only after success
- [x] 3.2 event mapping: local ids → server ids, HLC → ISO time, types the server does not store stay local
## 4. UI
- [x] 4.1 classroom "Sync to the server" card (lazy): offline notice, sign-in (password → TOTP or enrolment code), Sync now, sign out
## 5. Checks
- [x] 5.1 end-to-end against the real app on PGlite: ids + team totals; drop after the server stored → retry stores nothing new, outbox empty

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] design · 2026-11-05 · map local → server by student code / team name; outbox keyed by (device, seq); teacher-triggered only (rule 5)
- [x] test · 2026-11-05 · SyncRepo contract (memory + Dexie), outbox e2e on PGlite, SQL roster checks (62)
- [x] build · 2026-11-05 · storage v2, api-client sync, server get-class-roster, classroom card
- [x] verify · 2026-11-05 · pnpm check 359, test:devices 69, screenshots 360/390/1280 (no overflow, brand palette)
- [x] review · 2026-11-05 · security-reviewer PASS; fixed 6 Medium (no network until the teacher taps Connect; locked while a game runs or presents; no TOTP enrolment on the classroom screen → /admin/; client keys make create-class/start-session idempotent (V0002); link saved right after class creation; foreign class roster → 404) + 2 Low (view filters by school; password not trimmed/kept)
- [x] ship · 2026-11-05 · merged; V0002 applied to ChapySync
