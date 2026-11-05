# single-page-classroom Specification

## Purpose
Teachers run the whole lesson in one browser tab: setup beside the class-facing stage area, with a full-screen presentation mode instead of a second window.

## Requirements

### Requirement: Everything happens in one page
The teacher SHALL set up and run a lesson in one browser tab; no second window is required.

#### Scenario: Present on the projector
- **WHEN** the teacher presses "Trình chiếu" (or F) in `/lop-hoc`
- **THEN** the game area SHALL enter full screen in the same tab, and Esc SHALL return to the setup panel with all choices kept

#### Scenario: Old links keep working
- **WHEN** someone opens `/console` or `/stage`
- **THEN** they SHALL land on `/lop-hoc`
