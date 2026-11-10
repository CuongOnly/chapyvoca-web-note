# Tasks

## Scope

Large deployment initiative split into three medium changes. This change implements Phase 1 only. Phases 2 and 3 get their own OpenSpec changes after Phase 1 ships.

## Files

- `openspec/changes/connect-neon-render/proposal.md`
- `openspec/changes/connect-neon-render/design.md`
- `openspec/changes/connect-neon-render/tasks.md`
- `openspec/changes/connect-neon-render/specs/render-backend-deployment/spec.md`
- `06-testing/60-repo-gates/render-deploy.test.ts`
- `render.yaml`
- `Dockerfile`
- `.dockerignore`
- `07-deployment/20-render/RENDER.md`
- `07-deployment/README.md`
- `07-deployment/10-environments/ENVIRONMENTS.md`
- `07-deployment/60-google-cloud/GOOGLE-CLOUD.md`
- `09-docs/INDEX.md`

## Phase 1 — Render backend and Neon readiness (this change)

- [x] 1.1 Add Render Blueprint settings for the existing `https://chapyvoca.onrender.com` Native Node service: Node 24/pnpm 10.18.0, platform port, and `/api/health`.
- [x] 1.2 Keep database/auth credential values out of the repository; specify separate least-privilege app/auth roles and no migration at web startup.
- [x] 1.3 Document Neon branches/bootstrap, secret names, production public origin, health verification, and rollback.
- [x] 1.4 Mark the Google Cloud guide as legacy and update deployment/environment indexes to the active Render path.
- [x] 1.5 Local build, documentation/configuration, and test gates pass; live health/auth confirmation still requires a reachable provider endpoint.

## Follow-up medium changes

- [ ] Phase 2: Vercel classroom/admin builds, same-origin `/api/*` rewrite to Render, frontend environment values, and SEO artifacts.
- [ ] Phase 3: Cloudflare DNS/proxy/cache rules, isolated GitHub preview/production flow, protected migration automation, custom domain, Search Console, and launch/rollback runbook.

## Phase log

- [x] plan · 2026-11-09 · selected Neon + Render + Vercel + Cloudflare and split the work into three phases
- [x] design · 2026-11-09 · updated the Render interface from Docker to the existing Native Node runtime, based on the supplied deploy log
- [x] test · 2026-11-09 · three deployment contract tests now require Native Node 24, frozen pnpm commands, secret separation, and health status
- [x] build · 2026-11-09 · aligned Blueprint/runbook with Native Node 24.22.1 and reran backend build plus targeted tests
- [x] verify · 2026-11-09 · `pnpm check`, `docs:check`, `spec:validate`, `agents:check`, and `git diff --check` pass; live endpoint is not reachable here, and supplied logs stop at process start
- [x] review · 2026-11-09 · security reviewer PASS; no in-scope security findings. Runtime adjusted to match user-provided Native Node deploy logs.
- [ ] ship
