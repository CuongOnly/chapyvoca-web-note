## Why
Nothing can be built or checked yet: there is no workspace, no `pnpm check`, and no CI gate. Every later change
(selection service, importer, first game) depends on one command that tells any agent whether it broke something.

## What Changes
- Create the pnpm + Turborepo workspace with empty packages: contracts, domain, content, storage, engine-kit, ui.
- Move `05-source/shared/contracts/src/game-plugin.ts` in unchanged; add `tsconfig.base.json` (strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes).
- Add `pnpm check` = typecheck + lint + boundaries (dependency-cruiser) + unit (Vitest) + size (size-limit).
- Turn on the CI jobs in `.github/workflows/ci.yml` that are currently skipped until `turbo.json` exists.

## Out of scope
Any game, UI, storage logic, or Phaser. No new runtime dependency.

## Impact
- Packages: all (empty shells). `05-source/shared/contracts` content does NOT change (no ADR needed).
- Budgets: establishes size-limit entries (shell <= 250 KB gzip, game <= 150 KB gzip).
