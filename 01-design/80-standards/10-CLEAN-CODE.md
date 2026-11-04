# CC — Clean code

| ID | Rule | Máy kiểm |
|---|---|---|
| CC-01 | One file = one responsibility, stated in its `@purpose` header. A second responsibility goes to a new file. | review |
| CC-02 | Files ≤ 300 lines · functions ≤ 40 lines · parameters ≤ 4 (else one object) · nesting depth ≤ 3 · cyclomatic complexity ≤ 10. | ESLint `max-lines`, `max-lines-per-function`, `max-params`, `max-depth`, `complexity` |
| CC-03 | Names say intent: functions are verbs (`drawStudent`), booleans are questions (`isPresent`), no abbreviations except `id`, `db`, `ctx`, `rng`. | review |
| CC-04 | Business rules are pure functions (input → output, no I/O). I/O lives at the edges (route, db.ts, view, adapter). | dependency-cruiser layers |
| CC-05 | Early return instead of nested `if/else`; no `else` after `return`. | ESLint `no-else-return` |
| CC-06 | No magic numbers/strings: named constants or tokens (budgets, limits, timings, error keys). | ESLint `no-magic-numbers` (domain, server) |
| CC-07 | Immutable data by default (`readonly`, spread, no parameter mutation). Mutation only inside a function's own locals or pooled hot paths (ALG-12). | ESLint `no-param-reassign` |
| CC-08 | Expected failures return `Result<T, E>`; `throw` only for programmer errors. Never swallow errors (`catch {}` must log or rethrow). | ESLint `no-empty`, review |
| CC-09 | Comments explain *why*, never *what*. Every exported symbol has a one-line doc. No commented-out code, no TODO without an OpenSpec change id. | ESLint `no-warning-comments` (allows `TODO(change-id)`) |
| CC-10 | No duplication: the third similar block is extracted into the owning module (STRUCTURE.md §3). | review (`cp-design` reuse check) |
| CC-11 | No `console.*`; use the logger (server) or the dev-only debug channel (client). | ESLint `no-console` |
| CC-12 | Dependencies point inward: view → model → domain; route → service → db. Never the reverse, never skip a layer. | dependency-cruiser |
| CC-13 | Every bug fix starts with a failing test reproducing it. | review |
