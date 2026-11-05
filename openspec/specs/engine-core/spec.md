# engine-core Specification

## Purpose
Shared game runtime: leak-free scopes, one frame loop, adaptive quality tiers, token-based motion that honours quiet mode, and allocation-free particles.

## Requirements

### Requirement: Nothing leaks after destroy
A scope SHALL release every listener, timer, frame task and animation it registered when disposed.

#### Scenario: Mount and destroy twenty times
- **WHEN** a game using a scope is mounted and destroyed 20 times
- **THEN** listener and timer counts SHALL return to baseline

### Requirement: One frame loop for the whole app
All per-frame work SHALL run inside one requestAnimationFrame loop that stops when no task is registered.

#### Scenario: Idle app
- **WHEN** every frame task has been removed
- **THEN** no requestAnimationFrame callback SHALL stay scheduled

### Requirement: Quality adapts to the device
The governor SHALL lower the tier when the frame-time p95 stays above budget and raise it again only after a stable period.

#### Scenario: Slow smart board
- **WHEN** p95 frame time stays above 22 ms for 2 seconds at tier `high`
- **THEN** the tier SHALL drop to `medium` and SHALL NOT rise again within the next 5 seconds

### Requirement: Motion honours reduced motion
`animate()` SHALL jump to the final frame without animating when reduced motion or quiet mode is active.

#### Scenario: Quiet mode
- **WHEN** `animate()` runs while the root has `data-motion="reduced"`
- **THEN** the element SHALL end in its final state and the returned promise SHALL resolve within one frame
