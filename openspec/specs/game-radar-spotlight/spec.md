# game-radar-spotlight Specification

## Purpose
Whole-class call-on: a spotlight sweeps over every name and locks on the student decided (and logged) before it moves; reduced motion shows the result at once.

## Requirements


### Requirement: The spotlight stops on the decided student
The light SHALL end on the card of the student returned by selection.draw(), and SHALL NOT stop on that card earlier in the sweep.

#### Scenario: Any class size
- **WHEN** selection returns student i in a class of n (1 ≤ n ≤ 100)
- **THEN** the last waypoint SHALL be card i and no earlier waypoint SHALL be card i

### Requirement: Reduced motion shows the result at once
With reduced motion or quiet mode the light SHALL NOT sweep; the chosen card and name SHALL appear without movement.

#### Scenario: Quiet mode
- **WHEN** reducedMotion is on and the teacher presses the button
- **THEN** the result SHALL be shown at once and no sweep tween SHALL exist

### Requirement: The spotlight never leaks
Destroying the game SHALL stop every tween, listener and frame task and empty the container.

#### Scenario: Destroy mid-sweep
- **WHEN** the game is destroyed while the light is moving
- **THEN** no tween SHALL remain on the light and the container SHALL be empty
