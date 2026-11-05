## Why
Phase 1 runs offline on the teacher device: class lists, the event log of each lesson and the question bank must survive reloads, tab crashes and browser restarts, and a class must be exportable/importable as one JSON file (ADR-0004: no encryption required for S2).

## Options
1. **Ports + Dexie + memory, one shared contract suite (chosen).** Features depend only on ports; tests run the same scenarios against both stores; Dexie stays inside `storage`.
2. Dexie tables called directly from features: fastest to write, but breaks STRUCTURE §3 ("lưu dữ liệu → cổng storage/ports") and makes tests need IndexedDB everywhere.
3. One generic key/value port for everything: fewer files, but loses typed queries (events by session, unsynced events) and pushes indexing into features.

## What Changes
- `ClassRepo` (class + students + teams, one record per class), `EventRepo` (append idempotent on deviceId+seq, listBySession in HLC order, unsynced/markSynced), `QuestionRepo` (putMany, get, list by subject).
- Memory and Dexie implementations; Dexie schema v1 in `classplay-data` (separate from prefs DB).
- Every write validated at the boundary with Zod (`parseWith`): poison keys, bad ids, S1-looking columns rejected.
- `exportClass` / `importClass`: versioned JSON (`format: "chapyvoca.class"`, `version: 1`); import validates and never trusts the file (rule 5).
- New Zod schema `classRecordSchema` in shared/schemas.

## Out of scope
Roster editor UI (next change `roster-editor`), Excel/CSV import (content-import), sync to server (sync-v1), snapshots.

## Impact
- Phase: F3. Packages: storage, schemas (one new schema file). No contract change.
- Standards: CC-04, TS-03, SEC-12, SEC-24, ALG-09 (HLC order).
