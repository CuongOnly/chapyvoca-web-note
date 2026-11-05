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
