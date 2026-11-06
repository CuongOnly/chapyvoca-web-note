## Files
- 05-source/shared/schemas/src/{remote/**,api/remote/**,api/index.ts,index.ts}
- 05-source/backend/server/src/core/remote/{room-store,room-error,events-route}.ts, core/app/{app-deps,build-app,register-modules}.ts, modules/remote/**; test/remote/remote.int.test.ts
- 05-source/frontend/api-client/src/endpoints/remote/**, src/index.ts
- 05-source/frontend/app-classroom/src/features/remote-host/**, routes/remote/{remote-page.tsx,remote-link.ts,wake-lock.ts,remote.css} (clicker-keys.ts removed: lesson-run/keys.ts covers it), app/{app,router}.tsx, routes/classroom/{classroom-page,setup-panel}.tsx, i18n/{vi,en}.json
- 06-testing/50-devices/serve-dist.ts (/api proxy), 06-testing/20-e2e/phone-remote.e2e.devices.test.ts

## 1. Server
- [x] 1.1 in-memory rooms (6-digit code, 32-byte keys, approval, 2 h TTL, ≤ 500 rooms), 5 public actions + SSE events route
## 2. Client
- [x] 2.1 contracts + api-client endpoints + fetch-based SSE reader
- [x] 2.2 classroom host card (code, approve/deny, stop) mapping commands onto keys/lesson; state publish throttled 250 ms
- [x] 2.3 phone page: code form, waiting, student card, volunteer tiles, Back/Thanks/Next-✓, quiet, wake lock
## 3. Checks
- [x] 3.1 server integration over a real port + real SSE; e2e projector + phone; screenshots 320×568 @200% text, 390, 1280

## Phase log
- [x] plan · 2026-11-05 · restored from drop (owner); server relay over SSE + POST chosen (no new dependency)
- [x] design · 2026-11-05
- [x] test · 2026-11-05
- [x] build · 2026-11-05
- [x] verify · 2026-11-05 · pnpm check 371, test:devices 73; 320 @200% fixed (input overflow, word breaks, team score format)
- [x] review · 2026-11-06 · security BLOCK (stale listeners, approval race, DoS caps) + perf BLOCK (host rebuilt on quiet, start/join/wake-lock races) → fixed (keyed listeners, pending = taken + 3-digit confirm, per-IP caps, one SSE per key, generation guards) → both PASS; MEDs fixed (per-IP fail window, only unpaired rooms count). Follow-ups (Low): confirm in approve body, block denied IP 5 min, expiry sweep timer
- [x] ship · 2026-11-06 · merged
