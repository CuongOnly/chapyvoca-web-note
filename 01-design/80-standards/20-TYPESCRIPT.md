# TS — TypeScript

| ID | Rule | Máy kiểm |
|---|---|---|
| TS-01 | `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax` on everywhere. | tsconfig |
| TS-02 | No `any`, no non-null `!`, no `as` casts except `as const` and branded-id constructors in one file per package. | ESLint `no-explicit-any`, `no-non-null-assertion`, `consistent-type-assertions` |
| TS-03 | Every external input is parsed with Zod at the boundary (file, HTTP body/params, DB row, BroadcastChannel message, localStorage). Inside the boundary, trust the types. | review + contract tests |
| TS-04 | IDs are branded (`StudentId`, `SessionId`…); never pass a raw string where an id is expected. | types |
| TS-05 | Unions are handled with exhaustive `switch` ending in `assertNever(x)`. | ESLint `switch-exhaustiveness-check` |
| TS-06 | Async code: no floating promises; every await path handles abort (`AbortSignal`) and timeout. | ESLint `no-floating-promises`, `no-misused-promises` |
| TS-07 | Public API of a package = `src/index.ts` only; types exported with `export type`. | dependency-cruiser |
| TS-08 | Numbers that must be exact (points, money, probabilities in tests) use integers or fixed-point (ALG-01), never accumulated floats. | review |
