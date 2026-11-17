## MODIFIED Requirements

### Requirement: Chapy reacts to taps and rests
The system SHALL show Chapy with one of ten studio actions on a grass island, SHALL change to another action with a short speech line on every tap, SHALL let Chapy fall asleep after the idle time set by the admin, and SHALL stop all Chapy animations shortly after it falls asleep or while the tab is hidden.

#### Scenario: Idle
- **WHEN** nobody touches Chapy for the configured idle time
- **THEN** Chapy SHALL sleep and stop repainting after a short breathing animation

## ADDED Requirements

### Requirement: The mascot is configured by the admin
The system SHALL read the mascot settings (enabled, roaming, desktop size, phone size, speed, fur colour, grass island, automatic actions, action interval, idle time, greeting) from the site settings managed in the admin console, and SHALL rebuild Chapy when they change.

#### Scenario: Small on phones
- **WHEN** the phone size is "small"
- **THEN** Chapy SHALL be at most about 64 px wide and sit above the bottom navigation bar
