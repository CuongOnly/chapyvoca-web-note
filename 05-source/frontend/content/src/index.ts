/**
 * @file 05-source/frontend/content/src/index.ts
 * @purpose Barrel của gói content: đọc CSV/xlsx, pipeline nhập, importer câu hỏi + danh sách lớp, file mẫu, client Worker
 * @exports LIMITS, Table, ReadError, RowError, ImportResult, parseCsv, readXlsx, importQuestions, QuestionDefaults, importRoster, questionTemplateCsv, importFileInWorker, runImport, ImportKind, ImportRequest, ImportResponse
 * @reuses ./pipeline, ./readers, ./importers, ./templates, ./worker
 * @standards TS-07, CC-01
 * @change openspec/changes/content-import
 */
export { LIMITS } from "./pipeline/limits";
export type { ReadError, Table } from "./pipeline/limits";
export type { ImportResult, RowError } from "./pipeline/result";
export { parseCsv } from "./readers/csv.reader";
export { readXlsx } from "./readers/xlsx.reader";
export { importQuestions } from "./importers/questions.importer";
export type { QuestionDefaults } from "./importers/questions.importer";
export { importRoster } from "./importers/roster.importer";
export { questionTemplateCsv } from "./templates";
export { importFileInWorker } from "./worker/worker-client";
export { runImport } from "./worker/run-import";
export type { ImportKind, ImportRequest, ImportResponse } from "./worker/run-import";
