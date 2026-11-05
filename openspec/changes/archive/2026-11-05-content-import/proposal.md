## Why
Teachers bring questions and class lists as Excel/CSV. Parsing untrusted files is the riskiest input path, and games need a real question bank.

## Options
1. **One pipeline in a Web Worker: read (CSV / xlsx via read-excel-file) → sanitize → map columns → Zod validate → Result with row errors (chosen).** Owner chose read-excel-file (MIT, ~30 KB, lazy) on 2026-11-05.
2. SheetJS Community: reads .xls/.ods too, but ~300 KB and the npm build is outdated.
3. CSV only: no dependency, but teachers must convert every file.

## What Changes
- content package: limits, CSV reader (BOM, ; , tab delimiters, RFC 4180 quotes), xlsx reader, sanitize, header aliases (Vietnamese with/without diacritics + English), question and roster importers, Worker + client with timeout.
- Question bank card in the setup panel: count, import with preview (valid rows + first errors by row), save to IndexedDB, download a CSV template (UTF-8 BOM for Excel).
- Hostile fixtures in 06-testing/40-fixtures/hostile.

## Out of scope
Showing questions during a turn (next change), .docx import, AI drafts.

## Impact
content (new dependency read-excel-file 9.3.12), app-classroom (question-bank feature). Standards: SEC-24 (uploads are data, limits first), TS-03, rule 5, UX-01.
