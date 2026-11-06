## ADDED Requirements

### Requirement: Works on every supported phone
The remote SHALL pass the device matrix: 320–440 px phones, foldables, landscape, 200% text, iOS Safari, Chrome, Samsung Internet, Zalo webview.

#### Scenario: Small phone with large text
- **WHEN** the remote opens at 320×568 with text scaled to 200%
- **THEN** no horizontal scroll, primary buttons ≥ 56 px and all labels readable without truncation
