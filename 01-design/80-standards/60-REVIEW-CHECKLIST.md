# Review checklist (cp-review) — trích mã luật, không giải thích dài

Output format for reviewers: `severity | file:line | rule ID | fix` (max 15 rows), then PASS or BLOCK.
BLOCK when any **High** row exists. Severity: High = SEC-*, SQL-02/03/09/11, ALG-01/02/03 in selection, TS-03 at a boundary; Medium = other SQL/ALG/TS; Low = CC.

## Always
- [ ] Changed files ⊆ tasks.md "Files" (CC-01, STRUCTURE §5)
- [ ] One responsibility per file; headers updated (CC-01, CC-09)
- [ ] No duplicate helper where STRUCTURE §3 / ALG table names an owner (CC-10, ALG-*)
- [ ] Every spec scenario has a test; bug fixes start with a failing test (CC-13)

## Frontend / API exposure
- [ ] Responses allowlisted via contract `.strict()` + serialize-response (SEC-01)
- [ ] No S1 in any response, store, URL, log (SEC-02, SEC-12, SEC-23)
- [ ] Stage receives StudentPublic only (SEC-03)
- [ ] Errors are `{errorKey, correlationId}` (SEC-04); auth responses `no-store` (SEC-05)
- [ ] Bundle scan clean; only `VITE_PUBLIC_*` used (SEC-10); source maps hidden (SEC-14)

## Server / database
- [ ] api.* = SECURITY DEFINER + pinned search_path + assert_teacher (SQL-02); RLS FORCE intact (SQL-03)
- [ ] Set-based, idempotent, capped inputs, constraint-backed invariants (SQL-04/05/06/07)
- [ ] Bind parameters only, no string-built SQL (SQL-09); keyset pagination, indexes (SQL-10)
- [ ] Helmet headers, CORS allowlist, CSRF origin check, rate limits (SEC-13, SEC-20, SEC-21)
- [ ] Secrets only from runtime env/secret manager, never logged (SEC-11)

## Logic / algorithms
- [ ] Randomness: Rng + ALG-02 bounded int (no `Math.random`, no `% n`) (ALG-01..04); crypto RNG for secrets (SEC-16)
- [ ] Exact arithmetic for points/probabilities (TS-08, ALG-01)
- [ ] No per-frame allocation in hot paths; single frame loop (ALG-12)
- [ ] Retries use full-jitter backoff and idempotent payloads (ALG-11)

## Teacher UX / phone
- [ ] ≤ 1 required action per student turn; waits have defaults and timeouts (UX-01, UX-02)
- [ ] Clicker keys work for every in-class action (UX-03); detail only in the post-lesson recap (UX-04)
- [ ] Device matrix green: 320–1024 px, landscape, 200% text, safe areas, targets ≥ 48/56 px (MOB-01…05)
- [ ] Remote route ≤ 60 KB gzip; works in Zalo/Facebook in-app browsers (MOB-07, MOB-08)
