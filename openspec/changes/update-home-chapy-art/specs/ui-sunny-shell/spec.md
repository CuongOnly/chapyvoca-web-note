# Spec Delta

## ADDED Requirements

### Requirement: Home map and footer meadow show no static Chapy picture
The learning map and the meadow above the footer SHALL NOT show a static Chapy picture (owner 2026-11-18: "bỏ 2 hình ảnh mặc định đi"); the roaming bottom-screen Chapy is the only mascot on these pages. Pose fragments of the roaming mascot SHALL NOT be used as standalone images.

#### Scenario: View the learning map and footer meadow
- **WHEN** a visitor views the learning map and the meadow immediately above the footer
- **THEN** neither shows a static Chapy picture, and the map illustration fills its card without an empty band below it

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
