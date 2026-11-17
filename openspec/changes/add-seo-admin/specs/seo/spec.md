## ADDED Requirements

### Requirement: Every public page is indexable with its own metadata
The system SHALL serve prerendered HTML for every public page with its own title, description, canonical URL, Open Graph data and structured data, SHALL list them all in the sitemap, and SHALL mark personal pages noindex.

#### Scenario: Vocabulary page
- **WHEN** a crawler fetches /hoc/tu-vung without running JavaScript
- **THEN** it SHALL receive the vocabulary page title, description, canonical and an h1

### Requirement: SEO is configured in the admin console
The system SHALL let the admin set the site name, title template, description, keywords, share image, Google and Bing verification codes and per-page titles and descriptions, SHALL apply them at runtime and at the next deployment, and SHALL escape them so they can never inject markup.

#### Scenario: Injection attempt
- **WHEN** an admin description contains markup
- **THEN** it SHALL be written as escaped text
