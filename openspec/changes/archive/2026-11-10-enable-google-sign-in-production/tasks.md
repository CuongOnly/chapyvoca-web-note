# Tasks

## Files

- `openspec/changes/enable-google-sign-in-production/.openspec.yaml`
- `openspec/changes/enable-google-sign-in-production/proposal.md`
- `openspec/changes/enable-google-sign-in-production/design.md`
- `openspec/changes/enable-google-sign-in-production/tasks.md`
- `vercel.json`
- `06-testing/60-repo-gates/vercel-google-auth.test.ts`
- `07-deployment/20-render/RENDER.md`
- `09-docs/INDEX.md`
- `00-bootstrap/STATE.md`
- `00-bootstrap/LESSONS.md`
- `openspec/changes/archive/2026-11-10-enable-google-sign-in-production/**`

## 1. Same-origin routing

- [x] Add repository-root Vercel config with classroom `outputDirectory`, `www` to apex redirect, ordered API rewrite to Render, then SPA fallback to `/index.html`; leave API caching disabled.
- [x] Assert output directory, canonical host redirect, API destination, rewrite order, external origin, and SPA fallback in a focused deployment contract test.
- [x] Verify with `pnpm.cmd exec vitest run 06-testing/60-repo-gates/vercel-google-auth.test.ts`.

## 2. Production OAuth runbook

- [x] Document classroom Vercel Root Directory, canonical `www` to apex behavior, Render secret names, canonical origin, exact callback, Preview limitations, and real-flow verification without recording secret values.
- [x] Verify docs and classroom output with `pnpm.cmd docs:check` and `pnpm.cmd --filter @classplay/classroom build`.

## 3. Repository gates

- [x] Run `pnpm.cmd check`, `pnpm.cmd spec:validate`, `pnpm.cmd docs:check`, and `pnpm.cmd agents:check`; all pass, bundle scan is clean, and both size budgets pass.

## Phase log

- [x] plan · 2026-11-10 · selected same-origin Vercel rewrite to the existing Render OAuth callback; credentials remain in provider secret stores
- [x] design · 2026-11-10 · confirmed repository-root output directory, `/api/*` rewrite order, secret boundary, and exact file ownership
- [x] test · 2026-11-10 · config contract test fails as expected because repository-root `vercel.json` is not present yet
- [x] build · 2026-11-10 · removed UTF-8 BOM from root config, set documented wildcard rewrites, and verified config tests plus classroom build
- [x] verify · 2026-11-10 · check, 51 specs, docs index, and agent config pass; 467 tests, bundle scan clean, size budgets pass
- [x] review · 2026-11-10 · security review PASS; canonical www-to-apex redirect addresses Better Auth's exact trusted-origin check.
- [x] ship · 2026-11-10 · archive change, record state/lesson, commit and push main.
