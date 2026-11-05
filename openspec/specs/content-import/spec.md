# content-import Specification

## Purpose
Teachers import questions (and class lists) from Excel/CSV in the browser: files are data, checked against limits before parsing, validated row by row, previewed before saving.

## Requirements


### Requirement: Files are data, checked before parsing
Imports SHALL reject files over the size, row, column or cell limits before building objects, and SHALL never evaluate content.

#### Scenario: Hostile file
- **WHEN** a file is larger than 2 MB, has more than 2000 rows, a cell over 2000 characters, a "__proto__" header or control characters
- **THEN** the import SHALL return an error or drop the bad rows, and nothing SHALL be saved without the teacher's confirmation

### Requirement: Questions import with row errors
A question file SHALL produce valid questions plus a list of errors naming the row and column, so the teacher can fix the file.

#### Scenario: Mixed file
- **WHEN** a CSV has three valid questions and one with no correct answer
- **THEN** three questions SHALL be valid and one error SHALL name its row and the "answer" column

### Requirement: Excel files from Vietnamese teachers work
CSV with BOM and ";" delimiter, headers with or without diacritics, and .xlsx files SHALL import the same rows.

#### Scenario: Same rows, three formats
- **WHEN** the same questions are given as CSV (comma), CSV (semicolon, BOM) and .xlsx
- **THEN** all three imports SHALL produce equal questions (ids aside)

### Requirement: Teachers can import from the classroom page
The setup panel SHALL show how many questions are saved, let the teacher import a file with a preview before saving, and download a template.

#### Scenario: Import and save
- **WHEN** the teacher imports a valid CSV and confirms
- **THEN** the question count SHALL increase by the number of valid rows and survive a reload
