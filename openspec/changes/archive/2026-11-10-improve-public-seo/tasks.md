# Tasks

## Files

- `openspec/changes/improve-public-seo/proposal.md`
- `openspec/changes/improve-public-seo/specs/public-landing/spec.md`
- `openspec/changes/improve-public-seo/design.md`
- `openspec/changes/improve-public-seo/tasks.md`
- `openspec/specs/public-landing/spec.md`
- `openspec/changes/archive/2026-11-10-improve-public-seo/**`
- `00-bootstrap/STATE.md`
- `00-bootstrap/LESSONS.md`
- `05-source/frontend/app-classroom/index.html`
- `05-source/frontend/app-classroom/public/banner-share.jpg`
- `00-bootstrap/30-tools/web/prerender.mjs`
- `05-source/frontend/app-classroom/test/seo-output.test.ts`

## 1. SEO contract tests

- [x] 1.1 Update production-output assertions to the approved title, description, keywords, canonical/Open Graph values and image; run `pnpm exec vitest run 05-source/frontend/app-classroom/test/seo-output.test.ts` and confirm failures match the unchanged metadata/image.
- [x] 1.2 Keep test fixtures limited to public URLs and verify the command above passes after test implementation is complete.

## 2. Homepage metadata and sitemap

- [x] 2.1 Update the homepage document head to the approved title, Vietnamese description, keywords, apex canonical, and matching Open Graph title/description/URL/image; verify with `pnpm --filter @classplay/classroom build`.
- [x] 2.2 Make sitemap generation use the canonical apex origin and the explicit indexable public URL set; verify generated XML with `pnpm --filter @classplay/classroom build`.
- [x] 2.3 Copy the existing share image to the requested public filename and verify the built output includes `dist/banner-share.jpg` using `pnpm --filter @classplay/classroom build`.

## 3. Integration verification

- [x] 3.1 Inspect generated `dist/index.html` and `dist/sitemap.xml` for the exact metadata, well-formed XML, unique canonical URLs, and private-route exclusion; run `pnpm spec:validate`.

## Phase log

- [x] plan · 2026-11-10 · selected apex metadata and a deterministic sitemap limited to crawlable prerendered routes
- [x] design · 2026-11-10 · confirmed canonical origin, sitemap allowlist, and static-build approach
- [x] test · 2026-11-10 · updated assertions for approved metadata and image; targeted suite now passes
- [x] build · 2026-11-10 · applied approved metadata, fixed sitemap origin, and published banner-share.jpg
- [x] verify · 2026-11-10 · pnpm check, spec:validate, and agents:check pass; sitemap/image assertions pass
- [x] review · 2026-11-10 · perf reviewer PASS; checklist scope, scenarios, bundle and file ownership checked
- [x] ship · archived and prepared for a dedicated commit to CuongOnly/ChapyVoca
