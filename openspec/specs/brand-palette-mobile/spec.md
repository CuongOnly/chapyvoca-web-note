# brand-palette-mobile Specification

## Purpose
The site wears the logo palette (never plain white, contrast tested) and the classroom and games fit phones and tablets without overlays covering the game.

## Requirements


### Requirement: Brand colours, never plain white
Every theme SHALL derive its surfaces from the logo palette, no surface SHALL be #FFFFFF, and text SHALL keep WCAG contrast (≥ 7:1 body text, ≥ 4.5:1 roles).

#### Scenario: Theme check
- **WHEN** the contrast suite runs over all themes
- **THEN** no surface is white and every pair meets its ratio

### Requirement: Games fit phones and tablets
On portrait phones and tablets the stage SHALL use a taller frame, lesson overlays SHALL NOT cover the game, and the spotlight SHALL stay on the chosen card after the layout changes.

#### Scenario: Judge bar appears on a phone
- **WHEN** a student is chosen on a 390×844 phone and the judge bar appears
- **THEN** the game area shrinks above the bar and the light stays on the chosen card
