## Why
Games need a real class: the teacher must create a class in seconds (paste names from Excel or Zalo), split it into teams, pick it before the lesson, and keep it across reloads, all offline. storage-local now provides the repositories.

## Options
1. **Paste-a-list editor in the setup panel (chosen).** One textarea (one full name per line), team count 0..6, auto display name = given name (last word, disambiguated), round-robin teams; class picker + export/import JSON + delete.
2. Row-by-row form editor: precise but slow for 40 students (UX-01 teacher time).
3. Wait for Excel import (content-import): blocks every game until the parser lands.

## What Changes
- New feature `features/class-roster` (model pure + hook + view + form), `app/repos.ts` (one Dexie repo set per tab).
- Classroom page passes the chosen class (StudentPublic only) to the game host.
- i18n keys `roster.*` (vi + en).

## Out of scope
Excel/CSV import with preview (content-import), attendance (attendance feature), editing single students after creation (later: re-paste overwrites).

## Impact
Package app-classroom only. Standards: UX-01..03, MOB-01..05, SEC-03, SEC-12, SEC-24, rule 7, rule 9.
