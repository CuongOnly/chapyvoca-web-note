# ADR-0010 — Enforced coding standards: secure data exposure, SQL procedures, approved algorithms, clean code

Status: Accepted (owner decision) · Date: 2026-11-04 · Docs: 01-design/80-standards/ · Spec: openspec/specs/data-exposure

## Context
Before code is written, the owner wants rules every AI follows: never expose user data, credentials or server internals to the
frontend; data layer as PostgreSQL procedures; safe algorithms instead of naive logic where it matters; clean code.

## Decision
1. Five standard sets with stable IDs (CC, TS, SQL, SEC, ALG) + one review checklist; priority SEC > SQL > ALG > TS > CC.
2. Every skeleton file carries `@standards <IDs>`; cp-design assigns IDs, cp-build meets them, cp-review reports by ID.
3. Machine enforcement wherever possible (drafted in `scaffold-monorepo/draft`): ESLint (typescript-eslint strict,
   eslint-plugin-security, eslint-plugin-no-secrets, size/complexity limits, banned APIs per layer), sqlfluff for SQL,
   `scan-bundle` after every frontend build, gitleaks, contract tests, `90-tests/security`.
4. Data exposure: responses allowlisted by shared `.strict()` contracts via `serializeResponse`; errors `{errorKey, correlationId}`;
   cookies only for sessions; `no-store`; hidden source maps; only `VITE_PUBLIC_*` in the client (spec data-exposure).
5. Algorithms catalog ALG-01…19 fixes one implementation per problem (unbiased integer draws, fixed-point weights,
   xoshiro128** with logged seed, Fisher–Yates, HLC ordering, incremental folds, full-jitter retry, pools, quickselect,
   inverted index, token bucket). Seeded PRNG changes from mulberry32 (demo) to xoshiro128**.
6. eslint-plugin-sonarjs rejected (LGPL-3.0); ESLint core complexity rules cover the need.

## Consequences
+ Reviews are short and objective (rule IDs); most violations fail before review.
+ Fairness and data integrity rest on proven algorithms with statistical/property tests.
− Stricter lint means more upfront effort per file; generators and templates already satisfy the rules.
