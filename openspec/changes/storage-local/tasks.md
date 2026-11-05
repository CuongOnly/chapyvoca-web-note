## Files
- 05-source/shared/schemas/src/class.schema.ts (new)
- 05-source/shared/schemas/src/index.ts
- 05-source/shared/schemas/test/class.schema.test.ts (new)
- 05-source/frontend/storage/** (src/ports/*, src/dexie/*, src/memory/*, src/backup/*, src/index.ts, test/*)

## 1. Schema
- [ ] 1.1 class.schema.ts: storedStudent, classRecord, classBackup, ClassSummary; export from index
## 2. Ports
- [ ] 2.1 class-repo.ts, event-repo.ts, question-repo.ts interfaces
## 3. Implementations
- [ ] 3.1 memory/repos.memory.ts
- [ ] 3.2 dexie/db.ts + dexie/repos.dexie.ts
- [ ] 3.3 contract suite (test/repo.contract.test.ts) green on both stores
## 4. Backup
- [ ] 4.1 backup/export-import.ts + hostile-file tests
## 5. Gate
- [ ] 5.1 `pnpm check` green

## Phase log
- [x] plan · 2026-11-05 · options: ports+Dexie+memory (chosen) / Dexie in features / generic KV
- [x] design · 2026-11-05 · 3 ports, Dexie v1 `classplay-data`, boundary validation via parseWith, versioned class backup
- [x] test · 2026-11-05 · class.schema (6 rejects), contract suite memory+Dexie (classes/events/questions, reload), backup round-trip + 7 hostile files; red (33 failing)
- [ ] build
- [ ] verify
- [ ] review
- [ ] ship
