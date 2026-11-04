## ADDED Requirements

### Requirement: Site identity ChapyVoca
The home page SHALL declare the site name ChapyVoca and a square favicon of Chapy that search engines can crawl.

#### Scenario: Browser tab and search result
- **WHEN** the home page is loaded
- **THEN** the document title starts with "ChapyVoca", a `rel="icon"` link points to a square image whose size is a multiple of 48 px, and a `WebSite` JSON-LD block has `name` "ChapyVoca"

#### Scenario: Icons are crawlable
- **WHEN** robots.txt is evaluated for Googlebot and Googlebot-Image
- **THEN** the home page, `/favicon.ico` and `/icon-*.png` are allowed

### Requirement: Mascot never competes with a question
The Chapy mascot SHALL NOT be shown or animated while a student is answering, and SHALL be static when reduced motion or quiet mode is on.

#### Scenario: Answer phase
- **WHEN** the turn state is `answering`
- **THEN** no mascot element is visible on the Stage
