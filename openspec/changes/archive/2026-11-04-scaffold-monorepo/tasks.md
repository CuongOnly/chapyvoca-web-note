## Files
- draft/ (pnpm-workspace.yaml, turbo.json, tsconfig*.json, vitest.config.ts, versions.json) → move to repo root
- 00-bootstrap/30-tools/new.mjs, 00-bootstrap/30-tools/repo-map.mjs (headers already describe behaviour)
- every `src/index.ts` skeleton under 05-source/{shared,frontend,backend} (replace `export {};` with real barrels as packages fill in)
- package.json, pnpm-workspace.yaml, turbo.json, tsconfig.base.json
- eslint.config.js, .prettierrc, .dependency-cruiser.cjs, .size-limit.json, vitest.config.ts
- 05-source/**/package.json, 05-source/**/tsconfig.json (one per package/app/game)
- 00-bootstrap/30-tools/{new.mjs,repo-map.mjs,impact.mjs}
- 05-source/shared/contracts/src/game-plugin.ts (move only, no edits)
- 00-bootstrap/STATE.md (<= 3 lines), 07-deployment/20-ci-cd/CI-CD.md (job rename)
- .gitattributes (eol=lf: fresh Windows clones got CRLF), .github/workflows/ci.yml (job `agents` named as in spec; Node 24 per ADR-0005; scan-bundle gated until host-shell builds dist/), .gitignore (`.turbo/`), .size-limit.json, versions.json (+size-limit pins)
- 06-testing/60-repo-gates/*.test.ts + 06-testing/40-fixtures/hostile/{layering,lint}/** (cp-test: gate tests need fixtures at layer paths)
- 00-bootstrap/30-tools/commit-msg-check.sh, 00-bootstrap/30-tools/secrets-scan.sh, 00-bootstrap/30-tools/docs-index.mjs, lefthook.yml (Windows fixes; pre-commit `check` glob pointed at old folders), 09-docs/INDEX.md (generated)

## 1. Workspace
- [x] 1.1 Add pnpm-workspace.yaml, turbo.json, tsconfig.base.json; keep existing package.json scripts
- [x] 1.2 Create the six package shells with `src/index.ts` exporting nothing yet (contracts re-exports game-plugin.ts)
- [x] 1.3 Check: `pnpm install && pnpm -r exec tsc --noEmit`

## 2. Guard rails
- [x] 2.1 ESLint flat config with the banned-API rules from design.md
- [x] 2.2 dependency-cruiser rules matching AGENTS.md "Layering"; add one failing fixture import test
- [x] 2.3 size-limit config with shell and per-game budgets
- [x] 2.4 Check: `pnpm check` passes and a deliberate `05-source/frontend/games/x -> 05-source/shared/domain` import fails it

## 2b. Agent tools
- [x] 2b.1 `00-bootstrap/30-tools/repo-map.mjs`: print @purpose + exported signatures per file (ts-morph or TS compiler API)
- [x] 2b.2 `00-bootstrap/30-tools/new.mjs`: copy `_template` folders and rename ids; `api-fn` writes SQL + test + wrapper stubs
- [x] 2b.3 Check: `pnpm repo:map 05-source/shared/domain` lists every skeleton file; `pnpm new game demo-x` creates a game that passes conformance

## 3. CI
- [ ] 3.1 (needs a GitHub remote; job renamed `agents`, Node 24) Confirm `.github/workflows/ci.yml` "build" job now runs (turbo.json exists) and passes
- [x] 3.2 Check: `pnpm spec:validate && pnpm agents:check`

## Phase log
- [x] plan · 2026-11-03 · proposal written
- [x] design · 2026-11-03 · configs drafted in draft/, versions pinned, skeleton tree created (01-design/10-architecture/STRUCTURE.md)
- [x] test · 2026-11-04 · 06-testing/60-repo-gates: 6 tests (5 red: no depcruise/eslint config, no `check` script, no CI job `agents`) + hostile fixtures
- [x] build · 2026-11-04 · 13 packages, check = typecheck+lint+boundaries+test+size green; repo:map/new/impact work; draft/ kept (delete was blocked) — remove at ship
- [x] verify · 2026-11-04 · check/spec/agents/docs/conformance green; violation fails check; fresh clone + frozen install green (after eol=lf fix)
- [x] review · 2026-11-04 · security-reviewer: 1 HIGH fixed (CI `pnpm audit --audit-level=high`; happy-dom 21.0.3→21.0.4 CVE), 2 LOW fixed (repo-map refuses .env*/secrets; vitest skips skeleton only without suites); self-review fixed lefthook gates that never blocked (`|| echo`, stale glob)

## Accepted LOW findings (follow-ups)
- LOW | .github/workflows/ci.yml | SEC-25 | license allow-list check not yet in CI → add with the first runtime dependency (host-shell)
- LOW | .github/workflows/ci.yml | SEC-10/14 | bundle scan gated on dist/index.html; `security:scan-bundle` script lands with host-shell (scan-bundle.mjs is its skeleton)
- LOW | eslint.config.js | SEC-24 | *.mjs/*.cjs tools not linted → add a non-type-checked JS block later
- LOW | pnpm audit | — | minimatch <11.0.1 (moderate, dev-only via eslint) → bump when eslint ships the fix
- [ ] ship
