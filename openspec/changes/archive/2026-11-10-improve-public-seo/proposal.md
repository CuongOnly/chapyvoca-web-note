# Proposal

## Why

ChapyVoca has launched on its own domain, but the public frontend's SEO signals must consistently use `https://chapyvoca.io.vn`. The current sitemap is valid XML but lists only the homepage, and the public landing metadata does not match the requested Chinese HSK positioning.

## What Changes

- Update the homepage title, description, requested keywords, Open Graph title/description/URL/image, and canonical URL for the chosen apex domain.
- Publish the existing share artwork at the requested `/banner-share.jpg` URL.
- Keep the generated sitemap valid XML and limited to canonical, publicly indexable pages; include only routes whose content is intentionally exposed to search engines.
- Make the generated sitemap origin deterministic so build environment overrides cannot publish a different canonical host accidentally.
- Keep private/classroom-only routes excluded from crawling.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `public-landing`: define the landing page's canonical SEO metadata and sitemap requirements.

## Impact

Packages/systems: `@classplay/classroom`, its prerender build utility, and public landing spec. No backend, database, API contract, or runtime dependency changes. `meta keywords` is included as requested for compatibility; it is not a substitute for useful page content or a ranking guarantee.

## Options

- **A (chosen):** Keep a deterministic, explicit sitemap of indexable prerendered routes and align all homepage metadata to the apex domain; low risk and reuses the current prerender pipeline.
- **B:** List every client-side route in the sitemap now; more URLs, but routes lack unique prerendered metadata and could create thin or duplicate search results.
- **C:** Replace the existing prerender pipeline with a full SSR/SSG SEO framework; higher migration and performance risk than the requested foundation requires.

## Out of scope

Guaranteeing first-place rankings, publishing new lesson/article content, changing app routing or robots exclusions, and migrating the hosting provider.
