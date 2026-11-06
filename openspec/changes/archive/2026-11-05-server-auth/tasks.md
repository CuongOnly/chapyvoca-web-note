## Files
- 05-source/database/{00-roles/roles.sql,15-auth/auth-tables.sql,60-grants/grants.sql,apply-order.json,90-tests/security/auth-isolation.test.sql}
- 05-source/backend/server/src/core/auth/{better-auth,auth-routes,auth-response,auth-pool,enrollment,login-throttle,session-resolver,create-teacher,password-hash,web-headers,auth-plugin}.ts
- 05-source/backend/server/src/core/{app/app-deps.ts,app/build-app.ts,config/secrets.ts,config/load-config.ts}, src/main.ts, package.json
- 05-source/backend/server/test/core/auth.int.test.ts, 05-source/shared/testing/src/db/pg-harness.ts (auth pool)
- versions.json (better-auth 1.7.12, @node-rs/argon2 2.2.2; dev @better-auth/utils 0.5.0)

## 1. Database
- [x] 1.1 schema auth + 5 tables, role classplay_auth, grants; isolation checks (test:db 44 checks)
## 2. Server
- [x] 2.1 createAuth (Argon2id, no sign-up, twoFactor, cookies, limiter), auth pool, routes mount (token stripped, revoke on password change)
- [x] 2.2 sessionResolver (MFA required), createTeacher, secrets/config (BETTER_AUTH_SECRET, AUTH_DATABASE_URL, PUBLIC_URL), main wiring
## 3. Checks
- [x] 3.1 auth.int.test.ts: Argon2id + no sign-up; password-only session refused by API; TOTP two-step; same answer for unknown email; CSRF; password change revokes others
- [x] 3.2 pnpm check green; built server smoke (auth route → error.internal without DB, no internals)

## Phase log
- [x] plan · 2026-11-04 · stub proposal created from the structure
- [x] design · 2026-11-05 · design.md (separate role/schema, MFA at API boundary, token stripped)
- [x] test · 2026-11-05 · 6 account scenarios + SQL isolation
- [x] build · 2026-11-05 · Better Auth 1.7.12 wired; student PINs / sign-in UI / reset mail deferred
- [x] verify · 2026-11-05 · pnpm check 333 tests, test:db 44 checks
- [x] review · 2026-11-05 · security-reviewer BLOCK (MFA enrolment by password alone) → fixed (MFA gate + enrollment code, body strip, real IP, per-account lockout, path normalisation) → re-review PASS
- [x] ship · 2026-11-05 · merged; OPEN: recovery codes hashed vs encrypted (owner decision, see design.md)
