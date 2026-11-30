# Tasks: add-release-repo

## Phase log
- [x] cp-plan · 2026-11-30 · chủ dự án chọn A.
- [x] cp-build+test · 2026-11-30 · make-release.mjs + test/60-repo-gates/release-allowlist.test.ts 3/3; bản thử 1503 file, 55 MB.

## Files
- `00-bootstrap/30-tools/release/make-release.mjs`
- `06-testing/60-repo-gates/release-allowlist.test.ts`
- `07-deployment/DEPLOY-RUNBOOK.md` (mục 11)

## Checklist
- [x] bản thử cài + build như Vercel/Render (2026-11-30: install --frozen-lockfile, pnpm build, build:site OK — 257 tệp classroom + 4 admin; server dist/main.js)
- [x] pnpm check
- [x] commit
