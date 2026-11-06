## Context
Accounts are S1 (ADR-0004/0005). Better Auth 1.7.12 (stable 1.x) provides cookie sessions, TOTP + backup codes and its own rate limiter; we add Argon2id hashing, a separate DB role and the glue to Fastify.

## Decisions
- **Separate role + schema**: tables of Better Auth live in schema `auth` (hand-written SQL `15-auth/auth-tables.sql`, CHECK `password like '$argon2id$%'`), used only by role `classplay_auth` through its own pool (`search_path=auth`). `classplay_app`/`classplay_maint` have no rights there; `classplay_auth` has none on `app`.
- **No self sign-up**: `disableSignUp`; teachers are created server-side with `createTeacher()` (admin console will call it).
- **MFA enforced at the API boundary**: `sessionResolver` accepts a session only if `twoFactorEnabled` is true and the role is known; a password-only session can just reach `/api/auth/*` to enrol TOTP.
- **Mount**: `/api/auth/*` → `auth.handler(Request)`; sign-in + two-factor use the `login` rate group (plus the library limiter), others `default`; CSRF origin check already covers these POSTs.
- **Token never in page storage**: the JSON `token` field is stripped from every auth response; the session lives only in the `chapy.session_token` httpOnly, SameSite=Lax (Secure in production) cookie.
- **Password change**: server forces `revokeOtherSessions: true`.
- **Argon2id** via `@node-rs/argon2` (m=19 MiB, t=2, p=1).
- **Boot**: `BETTER_AUTH_SECRET` (≥ 32 chars, required in production) + `AUTH_DATABASE_URL`; without them the server keeps `denyAll`.

## Review fixes (security-reviewer BLOCK → PASS)
- MFA gate in auth-routes: a session without TOTP may only call two-factor/enable, verify-totp, get-session, sign-out; first enrolment also needs the admin-issued one-time enrollment code (Argon2id-hashed, 24 h, cleared on success).
- Auth JSON bodies: token, ipAddress, userAgent, role, schoolId removed at every depth.
- Client IP = Fastify req.ip (TRUST_PROXY hops); client forwarding headers dropped.
- Per-account lockout (5 free fails, then 1, 2, 4… min, max 60), same answer as a wrong password; non-normalised paths (../, %2e) refused; trust-device disabled.
- Accepted trade-off: anyone who knows a teacher's email can lock that account for ≤ 60 min (admin unlock comes with the console). Counters are per process; move to the auth schema when running several servers.

## Open decision (owner)
Spec accounts asks for hashed recovery codes; Better Auth stores backup codes encrypted (reversible with BETTER_AUTH_SECRET). Options: (a) own hashed recovery-code flow, (b) ADR exception, (c) disable backup codes, admin re-issues an enrollment code. Recommended (c).

## Deferred (own changes)
Student PIN / picture-password accounts + class sign-out (phone-remote), frontend sign-in screen (sync-v1), password reset by email (needs mail), admin console (create/disable teachers).

## Rejected
- Better Auth tables in `app` or via its migration CLI (bypasses hand-reviewed SQL and RLS layout).
- Bearer tokens in localStorage (spec accounts forbids).
