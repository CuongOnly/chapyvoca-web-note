## Files
- 05-source/shared/schemas/src/class.schema.ts (new)
- 05-source/shared/schemas/src/index.ts
- 05-source/shared/schemas/test/class.schema.test.ts (new)
- 05-source/frontend/storage/** (src/ports/*, src/dexie/*, src/memory/*, src/backup/*, src/index.ts, test/*)

## 1. Schema
- [x] 1.1 class.schema.ts: storedStudent, classRecord, classBackup, ClassSummary; export from index
## 2. Ports
- [x] 2.1 class-repo.ts, event-repo.ts, question-repo.ts interfaces
## 3. Implementations
- [x] 3.1 memory/repos.memory.ts
- [x] 3.2 dexie/db.ts + dexie/repos.dexie.ts
- [x] 3.3 contract suite (test/repo.contract.test.ts) green on both stores
## 4. Backup
- [x] 4.1 backup/export-import.ts + hostile-file tests
## 5. Gate
- [x] 5.1 `pnpm check` green

## Phase log
- [x] plan · 2026-11-05 · options: ports+Dexie+memory (chosen) / Dexie in features / generic KV
- [x] design · 2026-11-05 · 3 ports, Dexie v1 `classplay-data`, boundary validation via parseWith, versioned class backup
- [x] test · 2026-11-05 · class.schema (6 rejects), contract suite memory+Dexie (classes/events/questions, reload), backup round-trip + 7 hostile files; red (33 failing)
- [x] build · 2026-11-05 · classRecordSchema (unique ids, team refs, ≤100/≤12), 3 ports + Repos, memory + Dexie v1 (events [deviceId+seq], [synced+order]), shared parseAll, versioned backup (1 MB cap); check 215 green
- [x] verify · 2026-11-05 · pnpm check 215/215 (typecheck, lint, boundaries, size); storage not yet wired into the app so devices unchanged
- [x] review · 2026-11-05 · security-reviewer PASS; fixed: (MED) next event order from max over ALL rows (own `order` index) + test append-after-sync; (LOW) import conflict unless overwrite, byte-size cap (UI must check File.size), batch cap 1000 + clamp unsynced limit. Info: re-validate rows in future Dexie migrations. check 220 green
- [x] ship · 2026-11-05 · archived
