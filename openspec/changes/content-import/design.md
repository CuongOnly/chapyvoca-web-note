## Interfaces (05-source/frontend/content)
```ts
// pipeline/limits.ts      LIMITS = { maxBytes: 2_000_000, maxRows: 2000, maxCols: 30, maxCell: 2000 }
// readers/csv.reader.ts   parseCsv(text): Result<Table, ReadError>            Table = readonly (readonly string[])[]
// readers/xlsx.reader.ts  readXlsx(input: Blob | ArrayBuffer): Promise<Result<Table, ReadError>>  (read-excel-file, first sheet)
// pipeline/sanitize.ts    cleanCell(s), headerKey(s) (lowercase, no diacritics, no spaces)
// pipeline/result.ts      RowError { row: number; column?: string; code: string }; ImportResult<T> { items; errors; rows }
// pipeline/pipeline.ts    toRecords(table, aliases, required) → { records, errors }
// importers/questions.importer.ts  importQuestions(table, defaults, newId): ImportResult<Question>
// importers/roster.importer.ts     importRoster(table): ImportResult<RosterRow>
// templates.ts            questionTemplateCsv(locale): string (UTF-8 BOM)
// worker/import.worker.ts + worker/worker-client.ts  importFile(file, request): Promise<Result<ImportResult<…>, ReadError | "timeout">>
```
Question columns (aliases): câu hỏi | loại (trắc nghiệm / điền / đúng sai) | A B C D E F | đáp án | giải thích | môn | khối | độ khó.
mcq: answer = letters ("B", "A,C"); short: answer alternatives split by "|", normalize numeric when all numeric; truefalse: đúng/sai/true/false.

## Reuse
parseWith + questionSchema + rosterRowSchema (schemas), Result (schemas), QuestionRepo.putMany (storage), appRepos (app), lazy-card pattern from roster-editor.

## Budget
content code + read-excel-file only in the Worker chunk; question-bank card lazy (like the roster card).
