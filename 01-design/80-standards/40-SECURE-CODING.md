# SEC — Bảo mật: không để dữ liệu nhạy cảm lộ ra frontend, bảo vệ server

> Mọi thứ gửi tới trình duyệt đều coi như **công khai với người đang dùng máy** (xem được qua DevTools). Vì vậy chỉ gửi đúng thứ màn hình cần.
> Phân loại dữ liệu: S1 tài khoản (cao) · S2 dữ liệu lớp (nội bộ) — ADR-0004.

## A. Dữ liệu trả về frontend
| ID | Rule | Máy kiểm |
|---|---|---|
| SEC-01 | Responses are **allowlisted**: every route returns `contract.response.parse(data)` with `.strict()` schemas through `core/http/serialize-response.ts`; unknown fields are dropped, never passed through. | contract tests |
| SEC-02 | Never send S1 to the client: password/PIN hashes, TOTP secrets, recovery codes, reset tokens, session ids, login emails of other users, internal role names, DB/infra details. | `data-exposure` spec tests |
| SEC-03 | Send the minimum S2 per screen: Stage gets `StudentPublic` only (id, displayName, avatarId, teamId). `displayName` is the short name by default and the full name only when the class teacher turns that option on (ADR-0004, ADR-0011). Notes, score history, other classes and any S1 never reach the Stage. | spec tests |
| SEC-04 | Errors to clients = `{ errorKey, correlationId }` only. No stack traces, SQL messages, file paths or library versions. | `error-map` tests |
| SEC-05 | Authenticated responses: `Cache-Control: no-store`; the service worker never caches `/api/**` or auth routes. | header test, SW test |
| SEC-06 | IDs exposed to clients are random UUIDs; no sequential ids, no enumeration endpoints without auth + class scope. | review |

## B. Bí mật, chứng chỉ, phiên đăng nhập
| ID | Rule | Máy kiểm |
|---|---|---|
| SEC-10 | No secret in the frontend bundle or repo: only `VITE_PUBLIC_*` env vars reach the client; build fails if the bundle contains key/token/password patterns, private keys or `.pem` content. | `scan-bundle`, gitleaks, `eslint-plugin-no-secrets` |
| SEC-11 | Server secrets (DB password, `AUTH_SECRET`, TLS keys/certs) come from the environment's secret manager at runtime; `load-config` validates them and never logs them; `.env*` never committed. | gitleaks, review |
| SEC-12 | Sessions only in `httpOnly; Secure; SameSite=Lax` cookies. No token in `localStorage`, `sessionStorage`, IndexedDB, URL, or JS-readable cookie. | `data-exposure` spec tests |
| SEC-13 | Cookie auth requires CSRF defence: Origin/Referer check on every state-changing request + `SameSite=Lax`; CORS allowlist of exact origins, no `*` with credentials. | integration tests |
| SEC-14 | Production source maps are not public (`sourcemap: "hidden"`, uploaded only to error tracking if ever used). | build config check |
| SEC-15 | Passwords/PINs/OTP handled only by Better Auth (Argon2id, constant-time compare, rate limits). No hand-rolled crypto (`crypto.subtle` only via approved helpers). | review |
| SEC-16 | Randomness for anything secret (codes, tokens, invite links) uses `crypto.getRandomValues` / `crypto.randomBytes`; the seeded game PRNG (ALG-03) is never used for security. | ESLint ban on PRNG import outside domain |

## C. Server và hạ tầng
| ID | Rule | Máy kiểm |
|---|---|---|
| SEC-20 | Security headers via `@fastify/helmet`: strict CSP (`default-src 'self'`, `script-src 'self'`, `style-src 'self'` + nonce only if ever needed, no `unsafe-inline`/`unsafe-eval`, `object-src 'none'`, `frame-ancestors 'none'`), HSTS, `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, `frame-ancestors 'none'`. | header test |
| SEC-21 | Rate limits per route group (login, reset, sync, default) with `@fastify/rate-limit`; lockout counters per account + IP (spec accounts). | integration tests |
| SEC-22 | Least privilege end to end: app DB role = EXECUTE `api.*` + SELECT `report.*` only; jobs use `classplay_maint`; no superuser at runtime. | `90-tests/security` |
| SEC-23 | Logs are structured and redacted (`core/observability/redact.ts`): never S1, never cookies/authorization headers, never request bodies of auth routes. | logger tests |
| SEC-24 | Input never becomes code: no `eval`/`new Function`, no `innerHTML` with data, KaTeX `trust:false`, uploaded SVG rejected, Zod at every boundary (TS-03). | ESLint `security/*`, `no-restricted-syntax` |
| SEC-25 | Dependencies pinned (lockfile), licenses on allowlist, advisories checked in CI; no `curl | sh`. | CI audit, gitleaks |
| SEC-26 | TLS everywhere outside localhost; HTTP → HTTPS redirect; certificates managed by the platform, private keys never in images or repo. | deploy checklist |
