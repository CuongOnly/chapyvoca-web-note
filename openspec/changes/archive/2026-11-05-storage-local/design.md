## Interfaces

```ts
// shared/schemas/src/class.schema.ts
export const classIdSchema;                       // idTextSchema
export const storedStudentSchema = z.strictObject({ id, code, fullName, displayName, avatarId, teamId?, birthYear? });
export const classRecordSchema   = z.strictObject({ id, name, gradeBand, students ≤ 100, teams ≤ 12, updatedAt });
export const classBackupSchema   = z.strictObject({ format: z.literal("chapyvoca.class"), version: z.literal(1), class: classRecordSchema });
export type ClassRecord, StoredStudent, ClassSummary = { id, name, gradeBand, studentCount, updatedAt };

// storage/src/ports/class-repo.ts
export interface ClassRepo {
  list(): Promise<readonly ClassSummary[]>;        // newest first
  get(id: string): Promise<ClassRecord | undefined>;
  save(record: unknown): Promise<Result<ClassRecord, ValidationError>>;   // validated at boundary
  remove(id: string): Promise<void>;
}
// storage/src/ports/event-repo.ts
export interface EventRepo {
  append(events: readonly unknown[]): Promise<Result<number, ValidationError>>; // all-or-nothing; idempotent on [deviceId+seq]
  listBySession(sessionId: string): Promise<readonly ClassEvent[]>;           // compareEvents (HLC) order
  unsynced(limit: number): Promise<readonly ClassEvent[]>;                    // oldest first
  markSynced(keys: readonly EventKey[]): Promise<void>;                       // EventKey = { deviceId, seq }
}
// storage/src/ports/question-repo.ts
export interface QuestionRepo {
  putMany(questions: readonly unknown[]): Promise<Result<number, ValidationError>>;
  get(id: string): Promise<Question | undefined>;
  list(): Promise<readonly Question[]>;
}
// storage/src/dexie/db.ts           createDb(name = "classplay-data") → Dexie v1: classes "id, updatedAt", events "[deviceId+seq], sessionId, synced", questions "id"
// storage/src/dexie/repos.dexie.ts  createDexieRepos(db) → { classes, events, questions }
// storage/src/memory/repos.memory.ts createMemoryRepos() → same shape (structuredClone on read/write)
// storage/src/backup/export-import.ts
export function exportClass(repo: ClassRepo, id: string): Promise<Result<string, "not_found">>;
export function importClass(repo: ClassRepo, json: string): Promise<Result<ClassRecord, "bad_json" | ValidationError>>;
```

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Boundary validation (poison keys, depth) | schemas `parseWith` | reuse |
| Event shape, HLC order | schemas `eventSchema`, domain `compareEvents` | reuse |
| Question shape | schemas `questionSchema` | reuse |
| Text cleaning | schemas `cleanText` | reuse |
| Dexie wiring style | preferences.dexie.ts | same pattern |

## Rejected approaches
- One table per student/team: a class is always read whole (≤ 100 students), so one record keeps reads to one IndexedDB get.
- Storing `synced` as a boolean index: IndexedDB cannot index booleans, so store `0 | 1`.

## Budgets
- Dexie is already in the shell (prefs); storage code adds ≤ 3 KB gzip. `list()` of 50 classes < 20 ms.

## Standards per file
- class.schema.ts: TS-03, SEC-24 (no S1 columns, strict objects)
- ports/*: CC-04, SEC-12 · dexie/*, memory/*: CC-04, SEC-12 · backup: SEC-24, rule 5 (file is DATA)
