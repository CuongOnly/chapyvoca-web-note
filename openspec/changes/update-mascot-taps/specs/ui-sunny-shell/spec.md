# Spec Delta

## MODIFIED Requirements

### Requirement: Chapy sleeps only when tapped three times
The roaming Chapy SHALL never fall asleep by itself; it SHALL walk continuously and perform one action every configured interval (default 10 s). Consecutive taps SHALL make it run faster (1), cry (2) and sleep with the "Z Z Z Z" cue (3); a tap while asleep, or the admin rest time, SHALL wake it.

#### Scenario: Visitor taps Chapy three times
- **WHEN** a visitor taps Chapy once, twice and three times within a few seconds
- **THEN** Chapy runs faster, then cries, then sleeps showing "Z Z Z Z"

#### Scenario: Nobody touches Chapy
- **WHEN** the page stays open without taps
- **THEN** Chapy keeps walking and changing actions and never sleeps
