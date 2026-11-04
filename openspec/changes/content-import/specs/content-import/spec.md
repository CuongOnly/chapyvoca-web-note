## ADDED Requirements

### Requirement: Hostile files are rejected safely
Importers SHALL enforce size, row, cell and decompression limits before parsing (ALG-17).

#### Scenario: Zip bomb
- **WHEN** an .xlsx expands beyond the decompression ratio limit
- **THEN** import SHALL stop with `error.input.tooLarge` and the UI SHALL stay responsive
