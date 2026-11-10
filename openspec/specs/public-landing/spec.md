# public-landing Specification

## Purpose
A fast, prerendered public landing page that explains ChapyVoca in Vietnamese and English and leads teachers into the classroom app.

## Requirements

### Requirement: Landing explains the product without JavaScript
The built `/` page SHALL contain the hero heading, the three how-it-works steps and the call to action as real HTML text.

#### Scenario: Crawler without JavaScript
- **WHEN** `/index.html` from the production build is read as plain HTML
- **THEN** it SHALL contain the Vietnamese hero heading, three step headings and a link to `/lop-hoc`

### Requirement: Landing is fast and accessible everywhere
The landing SHALL render without horizontal scroll from 320 px to 1440 px and keep targets ≥ 48 px.

#### Scenario: Smallest phone
- **WHEN** the landing renders at 320×568
- **THEN** no element SHALL overflow and every link/button SHALL be at least 48×48 px

### Requirement: Public landing publishes consistent canonical SEO metadata
The production homepage SHALL expose the requested Vietnamese title and description, the canonical URL, and matching Open Graph title, description, URL, and share image for `https://chapyvoca.io.vn`. The share image URL SHALL resolve to a public image. It MAY include a keywords meta tag for compatibility, but indexing eligibility SHALL not depend on it.

#### Scenario: Homepage metadata uses the canonical origin
- **WHEN** a crawler reads the production homepage HTML
- **THEN** the title is `ChapyVoca - Nền tảng học từ vựng tiếng Trung & Luyện thi HSK Miễn phí`, the description and Open Graph values match the approved copy, the canonical URL is `https://chapyvoca.io.vn/`, and the share image at `https://chapyvoca.io.vn/banner-share.jpg` exists in the production output

### Requirement: Sitemap lists only canonical public pages
The production sitemap SHALL be valid XML and contain only stable, publicly indexable canonical URLs on `https://chapyvoca.io.vn`. It SHALL exclude classroom-only, administrative, authenticated, and duplicate host routes.

#### Scenario: Sitemap matches the public canonical URL set
- **WHEN** the production sitemap is generated
- **THEN** each listed URL is absolute, uses the canonical origin, is publicly crawlable, and appears only once

#### Scenario: Private routes are not listed
- **WHEN** the sitemap is generated
- **THEN** `/lop-hoc`, `/admin/`, and other non-indexable routes are absent
