## Interfaces (`05-source/frontend/app-classroom/src/features/class-roster`)

```ts
// model.ts — pure, no DOM
export interface ParsedName { readonly fullName: string; readonly displayName: string }
export type ListError = "empty" | "too_many" | "too_long";
export function parseNames(text: string): Result<readonly ParsedName[], ListError>;     // trim, NFC, skip blank, strip "1." / "-" bullets
export interface DraftClass { readonly name: string; readonly gradeBand: GradeBand; readonly teamCount: number; readonly names: readonly ParsedName[] }
export function buildClass(d: DraftClass, deps: { newId(): string; now: number; teamName(n: number): string }): Result<ClassRecord, ValidationError>;
export function toRoster(c: ClassRecord | null): Roster;                                  // StudentPublic only (SEC-03)
export const MAX_TEAMS_UI = 6;

// use-classes.ts — React glue over Repos
export function useClasses(repos: Repos): { list, active, select(id), save(record), remove(id), exportActive(), importFile(file) }

// view.tsx / form.tsx — ClassRosterCard({ repos, onRoster }), NewClassForm({ onSave, onCancel })
// app/repos.ts — appRepos(): Repos  (lazy singleton createDexieRepos(createDb()))
```

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Validation of the whole class | schemas `classRecordSchema` via `ClassRepo.save` | reuse |
| Backup file | storage `exportClass` / `importClass` (conflict → confirm overwrite) | reuse |
| Roster shape for host | `Roster` in use-game.ts | reuse |
| Card/field/button styles | ui base.css (`cp-card`, `cp-field`, `cp-button`) | reuse |

## Rejected approaches
- Store "active class" in preferences: PreferenceKey is a closed union in storage; most recent class (list order) is a good default and avoids widening the port now.

## Budgets
- Feature code ≤ 4 KB gzip inside the classroom chunk; no new dependency.

## Standards per file
model.ts: TS-03, SEC-24, rule 9 · use-classes.ts: CC-04, SEC-12 · view.tsx/form.tsx: UX-01..03, MOB-01..05, rule 7/8 · app/repos.ts: CC-04
