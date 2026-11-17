# Spec Delta

## ADDED Requirements

### Requirement: Home map and footer meadow keep the original Chapy picture
The learning map and the meadow above the footer SHALL show the original Chapy picture (`/brand/chapy-256.webp`). Pose fragments of the roaming mascot SHALL NOT be used as standalone images, because they need the island and the animation stylesheet to render correctly.

#### Scenario: View the learning map and footer meadow
- **WHEN** a visitor views the learning map and the meadow immediately above the footer
- **THEN** both show a fully loaded Chapy picture, never a broken image or its alt text

### Requirement: Hiding the roaming Chapy lasts only for the current visit
When a visitor closes the bottom-screen Chapy with ×, the system SHALL hide it only until the page is reloaded, and SHALL clear any older multi-day hide so Chapy appears again.

#### Scenario: Visitor reloads after hiding Chapy
- **WHEN** a visitor hid Chapy and then reloads the page
- **THEN** Chapy appears again at the bottom of the screen

### Requirement: Sleeping Chapy displays a sleep cue
When the bottom-screen Chapy enters its sleeping action, the page SHALL display the decorative text “Z Z Z Z” above the mascot; the cue SHALL remain visible without motion when reduced motion is enabled.

#### Scenario: Chapy falls asleep
- **WHEN** the bottom-screen mascot is in its sleep action
- **THEN** “Z Z Z Z” is visible above the mascot and disappears when it wakes

#### Scenario: Reduced motion is enabled
- **WHEN** the mascot sleeps while reduced motion is enabled
- **THEN** the sleep text remains visible without animation
