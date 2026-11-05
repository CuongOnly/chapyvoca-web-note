# rich-text-katex Specification

## Purpose
Questions can contain formulas: TeX segments render with KaTeX (lazy, trust:false, DOM output), plain text never loads KaTeX, imported dollar-delimited cells are detected.

## Requirements


### Requirement: Formulas render without trusting the data
TeX segments SHALL render with KaTeX using trust:false; text outside $…$ SHALL be inserted as text nodes, and no data SHALL reach innerHTML.

#### Scenario: Hostile TeX
- **WHEN** a question contains \href{javascript:alert(1)}{x} or <img src=x onerror=alert(1)>
- **THEN** no link, image or script SHALL be created and the rest of the question SHALL still render

### Requirement: Plain questions never load KaTeX
Questions in plain format SHALL render as text without loading the KaTeX chunk.

#### Scenario: Plain prompt
- **WHEN** a plain question is shown
- **THEN** its text SHALL appear and KaTeX SHALL NOT be requested

### Requirement: Imported formulas are detected
An imported cell containing a $…$ pair SHALL be stored as tex.

#### Scenario: Formula cell
- **WHEN** the prompt cell is "Tính $\frac{1}{2} + \frac{1}{3}$"
- **THEN** the question prompt SHALL have format tex
