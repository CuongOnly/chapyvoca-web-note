## ADDED Requirements

### Requirement: The wheel lands on the decided student
The wheel SHALL stop inside the slice of the student returned by selection.draw().

#### Scenario: Any decided index
- **WHEN** selection returns index i for a wheel of n slices
- **THEN** the final rotation SHALL point inside slice i for every i < n
