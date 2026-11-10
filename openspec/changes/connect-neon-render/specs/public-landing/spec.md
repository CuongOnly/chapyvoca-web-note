# Spec Delta

## ADDED Requirements

### Requirement: Production SEO URLs use the canonical site origin
The production site SHALL publish one canonical origin consistently in its canonical link, Open Graph URL, WebSite structured data, robots sitemap reference, and generated sitemap locations.

#### Scenario: Production build uses the ChapyVoca domain
- **WHEN** the production site is built for ChapyVoca
- **THEN** its canonical and sitemap URLs SHALL use `https://chapyvoca.io.vn` and its robots file SHALL reference that sitemap
