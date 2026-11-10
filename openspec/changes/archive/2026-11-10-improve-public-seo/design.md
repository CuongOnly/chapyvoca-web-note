# Design

## Context

See `proposal.md` and the `public-landing` delta. The classroom app already prerenders `/`; `prerender.mjs` emits an XML sitemap containing only the apex homepage. The route is intentionally crawlable while classroom/admin routes remain excluded.

## Goals / Non-Goals

**Goals:** Keep homepage metadata and sitemap origin identical; make sitemap membership explicit and safe for indexing; preserve the existing prerender pipeline.

**Non-Goals:** Per-route SSR, new SEO content, changes to robots exclusions or domain redirects.

## Interfaces

No new exported runtime interfaces. The build artifact contract is the generated `dist/sitemap.xml` containing the canonical public URL set. Files must meet `SEO` (ADR-0014) and `CC-04` where applicable.

## Reuse check

| Need | Existing module | Decision |
|---|---|---|
| Render the landing into crawlable HTML | `05-source/frontend/app-classroom/src/prerender.tsx`, `00-bootstrap/30-tools/web/prerender.mjs` | Reuse the existing build pipeline |
| Sitemap URL set | `00-bootstrap/30-tools/web/prerender.mjs` | Keep a small explicit public allowlist; do not duplicate route discovery |
| Search metadata | `05-source/frontend/app-classroom/index.html` | Update existing document head |
| Share preview image | `05-source/frontend/app-classroom/public/og-image.jpg` | Reuse the existing 1200×630 artwork under the requested public alias `banner-share.jpg` |

## Rejected approaches

- Listing every client-side route before those pages have distinct prerendered content and metadata risks low-value or duplicate URLs.
- Introducing a separate SSR framework is unnecessary for the homepage and sitemap scope.
- No SEO-specific lesson was found in `00-bootstrap/LESSONS.md`.

## Decisions

- Use the exact apex origin `https://chapyvoca.io.vn` in title-adjacent metadata, canonical, Open Graph URL, and generated sitemap.
- Keep only `/` in the sitemap for this change because it is currently the only prerendered, search-targeted page. Add routes only alongside unique public content and canonical metadata.
- Make build-time sitemap origin fixed to the canonical origin, rather than allowing an ambient environment variable to silently change it.
- Include the requested `keywords` tag while treating it as compatibility metadata; meaningful page content and titles remain the SEO signals.
- Publish the already-approved share artwork at `/banner-share.jpg` by copying the current image, avoiding an unverified or broken OG URL.

## Risks / Trade-offs

- A one-URL sitemap gives limited discovery → add public routes in a later change when their content is crawlable and individually canonicalized.
- The site's `www` hostname may remain separately reachable → deployment/DNS must redirect it to the apex; this repo change only sets canonical signals.
- Search engines may take time to refresh signals → use Search Console URL Inspection and sitemap status after deploy.

## Migration Plan

Deploy the frontend build, inspect the served `<head>` and `/sitemap.xml`, then submit the sitemap in Search Console. Roll back by restoring the prior frontend deployment if the document or XML is malformed.

## Budgets

No runtime JavaScript, API, database, dependency, or animation budget changes. Static HTML/XML grows only by a small metadata block and a single sitemap URL; retain existing build and page-size budgets.

## Open Questions

None; the requested canonical origin is explicit.
