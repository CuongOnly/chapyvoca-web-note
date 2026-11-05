# game-magic-wheel Specification

## Purpose
First classroom game: a lucky wheel that always lands on the student decided (and logged) before it moves, with cartoon motion, a reduced-motion path and leak-free destroy.

## Requirements


### Requirement: The wheel lands on the decided student
The wheel SHALL stop inside the slice of the student returned by selection.draw().

#### Scenario: Any decided index
- **WHEN** selection returns index i for a wheel of n slices
- **THEN** the final rotation SHALL point inside slice i for every i < n

### Requirement: The decision is logged before the wheel moves
Each spin SHALL call selection.draw() exactly once before any animation starts, and SHALL show that student.

#### Scenario: One spin
- **WHEN** the teacher presses Spin
- **THEN** one draw SHALL be logged and the shown name SHALL be the drawn student

### Requirement: Reduced motion and quiet mode skip the spin
With reduced motion or quiet mode the wheel SHALL NOT spin; the chosen slice and name SHALL appear without movement or flashing.

#### Scenario: Quiet mode
- **WHEN** the theme has reducedMotion and the teacher presses Spin
- **THEN** the result SHALL be shown at once and no rotation SHALL be animated

### Requirement: The wheel never leaks
Destroying the game SHALL stop every timeline, listener and frame task and leave the container empty.

#### Scenario: Destroy mid-spin
- **WHEN** the game is destroyed while the wheel is spinning
- **THEN** no animation, listener or frame task SHALL remain
