# ADR-0012 — Brand ChapyVoca and mascot Chapy

Status: Accepted (owner decision) · Date: 2026-11-04 · Docs: 01-design/20-ui-ux/BRAND.md · Change: openspec/changes/brand-chapyvoca

## Context
The owner supplied the final logo (capybara mascot + "ChapyVoca" lettering) and the mascot alone. Both images had a fake
checkerboard painted in, so they needed real transparency. The site must show ChapyVoca with Chapy's face in browser tabs and Google results.

## Decision
1. Public product name = **ChapyVoca** in every user-facing string, `<title>`, manifest, `og:site_name` and `WebSite` structured data.
   Internal codename stays `classplay` (packages, repo, `cp-*` skills) to avoid churn; never shown to users.
2. Mascot = **Chapy** (capybara). Uses, limits and alt text in BRAND.md §3; never during a student's answer; one celebration per lesson.
3. Brand tokens sampled from the logo (BRAND.md §2) replace the prototype accent; text colours meet 4.5:1 on cream.
4. Assets: masters in `10-other/assets/brand/` (background removed), exports in `app-classroom/public/` — icons at multiples of 48 px,
   maskable icon, apple-touch-icon, 1200×630 social card, WebP logo/mascot. Total public brand weight ≤ 600 KB; the phone remote loads only `icon-96.png`.

## Consequences
+ Consistent identity across stage, phone, tabs, Google and Zalo/Facebook shares.
− Only one mascot pose exists; new poses must match the art style and be licensed (LICENSES.md) before use.
− Google may take days to weeks to show the favicon/site name; not guaranteed even when all requirements are met.
