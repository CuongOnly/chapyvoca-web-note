## Approach
- pnpm workspaces (`05-source/shared/*`, `05-source/frontend/*`, `05-source/frontend/games/*`, `05-source/backend/*`) + Turborepo pipelines `typecheck`, `lint`, `test`, `size`.
- dependency-cruiser rules mirror AGENTS.md "Layering" one-to-one; a violating import fails `pnpm check`.
- ESLint flat config + Prettier. Lint rule bans `eval`, `new Function`, `innerHTML` assignment, `Math.random`/`Date.now` in `05-source/shared/domain`.
- Vitest at the root with one placeholder test per package so the pipeline is green from day one.

## Rejected approaches
- Nx: heavier and more configuration for a solo/AI-driven repo; Turborepo is enough.
- One tsconfig per package without a base: drifts; strict flags must be shared.

## Budgets
Adds size-limit config only; no runtime code shipped.
