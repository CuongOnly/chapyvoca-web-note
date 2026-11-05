# domain-core Specification

## Purpose
Pure, deterministic classroom logic: unbiased seeded randomness, fair student selection, an HLC-ordered event log and positive-only scoring derived from events.

## Requirements

### Requirement: Unbiased randomness
Integer draws SHALL be unbiased and reproducible from a logged seed (ALG-02, ALG-03).

#### Scenario: No modulo bias
- **WHEN** `int(7)` is drawn 70,000 times from a seeded Rng
- **THEN** a χ² test over the 7 buckets SHALL pass at p > 0.001

#### Scenario: Same seed, same sequence
- **WHEN** two Rngs are created from the same 128-bit seed
- **THEN** their first 1,000 outputs SHALL be identical

### Requirement: Fair over a whole term
Balanced mode SHALL keep calls even across many sessions (ALG-06).

#### Scenario: Ten thousand simulated sessions
- **WHEN** 10,000 sessions of 30 draws over 35 present students are simulated in balanced mode
- **THEN** the mean (max − min) calls per session SHALL stay below the locked threshold and no present student SHALL have zero probability at any draw

### Requirement: Events have one order on every device
Events SHALL be ordered by HLC with tie-break (deviceId, seq) and de-duplicated by `deviceId:seq` (ALG-09).

#### Scenario: Same event received twice
- **WHEN** an event with an already-known `deviceId:seq` is ingested
- **THEN** the log SHALL keep one copy and derived totals SHALL not change
