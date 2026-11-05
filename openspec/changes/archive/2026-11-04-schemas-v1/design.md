## Interfaces (all in `05-source/shared/schemas/src`, exported from `index.ts`)

```ts
// result.ts — @standards TS-02, CC-05 (expected failures return Result, never throw)
export type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };
export function ok<T>(value: T): Result<T, never>;
export function err<E>(error: E): Result<never, E>;

// parse.ts — @standards TS-03, SEC-24
export interface ValidationIssue { readonly path: string; readonly code: string }        // path "options.2.text.text"
export interface ValidationError { readonly errorKey: 'error.validation'; readonly issues: readonly ValidationIssue[] }
/** Rejects poison keys (__proto__, constructor, prototype) at any depth and inputs deeper than 32 levels, then safeParse. */
export function parseWith<T>(schema: z.ZodType<T>, input: unknown): Result<T, ValidationError>;

// ids.ts — the ONE file per package allowed to cast to branded ids (TS-02, ESLint exemption)
export const studentIdSchema: z.ZodType<StudentId>; export const teamIdSchema: z.ZodType<TeamId>; export const questionIdSchema: z.ZodType<QuestionId>;
// ids: 1–64 chars [A-Za-z0-9_-]

// question.schema.ts — @standards TS-03, SEC-24 (text is data, rendered via textContent/KaTeX trust:false)
export const richTextSchema;  // text 1–2000 chars, no control chars except \n\t, format plain|tex
export const questionSchema: z.ZodType<Question>;   // discriminated on kind; rules:
//  mcq: 2–8 options, unique option ids, 1+ correctOptionIds ⊆ option ids · short: 1–20 accepted, normalize numeric|text|chem
//  pairs: 2–12 pairs · sorting: 2–6 categories, 2–30 items, every categoryId ∈ categories · ordering: 2–12 items, correctOrder = permutation
//  difficulty 1–5, expectedSeconds 3–600, topic ≤ 60, media ≤ 4 with alt required

// roster.schema.ts — @standards SEC-24, ADR-0004 (S2 roster, no S1)
export const rosterRowSchema;  // strict: code 1–32 [A-Za-z0-9_-], fullName 1–100, displayName? 1–40, birthYear? 1990–2035, team? 1–40; NFC-normalised, trimmed
export type RosterRow = z.infer<typeof rosterRowSchema>;

// event.schema.ts — @standards ALG-09 (HLC + deviceId:seq), rule 6 (positive-only), SEC-03
export const hlcSchema;       // { wallMs: int ≥ 0, counter: int 0–65535 }
export const eventSchema;     // envelope { deviceId, seq int ≥ 0, hlc, sessionId, type, payload } discriminated on type:
//  attendance.set {studentId, present} · draw.made {studentId, mode, probabilityPpm 0–1e6} · question.shown {questionId}
//  answer.judged {questionId, studentId, verdict correct|incorrect|skipped} · points.awarded {teamId, studentId?, points int 0–1000, role}
//  override.applied {target {deviceId, seq}, reason} · pass.granted|pass.used|lifeline.used|hand.raised {studentId}
//  game.started {gameId} · game.finished {gameId, summary? Record<string,int>}
export type ClassEvent = z.infer<typeof eventSchema>;
```

Compile-time contract check in `test/types.test.ts`: `expectTypeOf<z.output<typeof questionSchema>>().toEqualTypeOf<Question>()` (vitest expectTypeOf).

## Reuse check
| Need | Existing | Decision |
|---|---|---|
| Result type | skeletons in api-client/http/result.ts and content/pipeline/result.ts | **extract** to schemas/result.ts (3rd use); those skeleton headers now say "re-export from @classplay/schemas" |
| Question/Student types | contracts | reuse; schemas typed against them |
| Error keys | 01-design/60-api-design/ERROR-CODES.md `error.validation` | reuse |
| Stage-channel guards | engine-kit hand-written | stays for now (no hot-path Zod in engine); revisit in engine-core |

## Rejected approaches
- `z.string().brand()` — Zod's brand type differs from contracts `Brand<>`; use a typed transform in ids.ts instead.
- Allowing extra keys (`passthrough`) on roster rows — unknown columns would flow into storage; rows are strict.

## Budgets
- Zod 4 adds ~13 KB gzip when the shell first parses (importer / storage); tree-shaken from games (games never import schemas).
