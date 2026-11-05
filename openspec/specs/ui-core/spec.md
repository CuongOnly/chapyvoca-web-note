# ui-core Specification

## Purpose
One design-token source, grade-band themes readable from the back of the class, and Console primitives that work from 320 px phones to the projector.

## Requirements

### Requirement: Components work at every supported width
Every Console component SHALL render without horizontal scroll from 320 to 1024 CSS px wide (MOB-01).

#### Scenario: Smallest phone
- **WHEN** a Console screen renders at 320×568
- **THEN** no element SHALL overflow horizontally and every control SHALL be at least 48×48 px

### Requirement: Text is readable from the back of the class
Every theme SHALL give Stage text a contrast of at least 7:1 on its surface, and Console chrome text and button labels at least 4.5:1.

#### Scenario: Contrast of every theme
- **WHEN** the token set is built
- **THEN** each theme's on-surface/surface pair SHALL be ≥ 7:1 and on-primary/primary, muted/surface and status colours on surface SHALL be ≥ 4.5:1

### Requirement: Quiet and reduced motion always win
The theme SHALL switch all motion tokens to near-zero when the user prefers reduced motion or the teacher turns on quiet mode, whatever the intensity.

#### Scenario: Teacher turns on quiet mode
- **WHEN** a theme with intensity `hype` is applied with quiet mode on
- **THEN** the root SHALL carry `data-motion="reduced"` and every motion duration variable SHALL resolve to at most 1 ms

### Requirement: Tokens have one source
The CSS variables and the TypeScript tokens SHALL be generated from one JSON file, and the check SHALL fail when they drift.

#### Scenario: Hand-edited CSS
- **WHEN** `tokens.css` differs from what the generator produces from `tokens.json`
- **THEN** `pnpm tokens:check` SHALL exit non-zero
