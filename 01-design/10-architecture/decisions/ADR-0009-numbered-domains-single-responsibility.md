# ADR-0009 — Numbered project domains, one responsibility per file, one action per file per layer

Status: Accepted (owner decision) · Date: 2026-11-04 · Amends: ADR-0008 (structure) · Docs: STRUCTURE.md §1, §2, §5; API-CATALOG.md

## Context
The owner wants a project tree that stays manageable as frontend and backend grow: numbered domains (parent → child →
grandchild → great-grandchild), API calls in their own files per feature, no file doing several jobs, and fixes that do not
break unrelated code.

## Decision
1. **Domains 00–10** at the root (bootstrap, design, backend phases, frontend phases, database phases, source, testing,
   deployment, features, docs index, other). Children numbered 10, 20, 30… so new ones fit between. Tool-owned files stay at root.
2. **Inside code, no numbers** (paths live in imports); exception `05-source/database`, where the number is the apply order.
3. **One action = one file per layer, same kebab name:** shared contract → frontend `.api.ts` → backend `route/service/db.ts`
   → SQL function/view → tests. Shared building blocks: frontend `api-client/src/http/*`, backend `server/src/core/*`.
4. **SQL function renamed** `api.record_events` → `api.sync_events` to match the action name (draft re-tested: 15/15).
5. **Impact control:** `08-features/` maps each feature to its files; `pnpm impact <file>` (planned) lists dependents;
   CI runs tests for changed packages and their dependents.
6. **Docs:** documents live in the domain that owns them; `09-docs/INDEX.md` is generated (`pnpm docs:index`, checked in CI/hook).

## Consequences
+ `grep -r <action-name>` finds every layer of a feature; each file is small and testable alone.
+ Contract changes break the build on both sides at once instead of drifting.
− More, smaller files; generators (`pnpm new action|feature|game`) keep boilerplate at zero tokens.
− Paths are longer; agents use `09-docs/INDEX.md` and `pnpm repo:map` instead of browsing.
