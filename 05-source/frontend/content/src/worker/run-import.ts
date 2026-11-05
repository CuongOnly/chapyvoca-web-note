/**
 * @file 05-source/frontend/content/src/worker/run-import.ts
 * @purpose Một yêu cầu nhập (loại + file) → chọn bộ đọc theo đuôi file (.csv/.txt hoặc .xlsx) → importer → kết quả; thuần (chạy được trong Worker lẫn test)
 * @exports ImportKind, ImportRequest, ImportResponse, runImport
 * @reuses readers/*, importers/*, pipeline/limits
 * @standards SEC-24 (kiểm tra kích thước trước khi đọc), rule 5
 * @change openspec/changes/content-import
 */
import type { Question } from "@classplay/contracts";
import { err, ok, type Result, type RosterRow } from "@classplay/schemas";
import { importQuestions, type QuestionDefaults } from "../importers/questions.importer";
import { importRoster } from "../importers/roster.importer";
import { LIMITS, type ReadError, type Table } from "../pipeline/limits";
import type { ImportResult } from "../pipeline/result";
import { parseCsv } from "../readers/csv.reader";
import { readXlsx } from "../readers/xlsx.reader";

/** Loại dữ liệu cần nhập. */
export type ImportKind = "questions" | "roster";

/** Yêu cầu gửi vào Worker. */
export interface ImportRequest { readonly kind: ImportKind; readonly file: Blob; readonly name: string; readonly defaults: QuestionDefaults }

/** Kết quả trả về (structured clone). */
export type ImportResponse =
  | Result<{ readonly kind: "questions"; readonly result: ImportResult<Question> }, ReadError | "unsupported">
  | Result<{ readonly kind: "roster"; readonly result: ImportResult<RosterRow> }, ReadError | "unsupported">;

/** File → bảng theo đuôi. */
async function readTable(file: Blob, name: string): Promise<Result<Table, ReadError | "unsupported">> {
  if (file.size > LIMITS.maxBytes) return err("too_large");
  const lower = name.toLowerCase();
  if (lower.endsWith(".xlsx")) return readXlsx(file);
  if (lower.endsWith(".csv") || lower.endsWith(".txt")) return parseCsv(await file.text());
  return err("unsupported");
}

const SEQ_DIGITS = 4;
const RAND_CHARS = 8;

/** Id sắp xếp được theo thứ tự nhập (kho trả theo id → giữ thứ tự câu trong file): q-<thời điểm>-<số thứ tự>-<ngẫu nhiên>. */
function sortableIds(): () => string {
  const stamp = Date.now().toString(36);
  let n = 0;
  return () => `q-${stamp}-${String(n++).padStart(SEQ_DIGITS, "0")}-${crypto.randomUUID().slice(0, RAND_CHARS)}`;
}

/** Chạy một lần nhập. */
export async function runImport(req: ImportRequest): Promise<ImportResponse> {
  const table = await readTable(req.file, req.name);
  if (!table.ok) return table;
  if (req.kind === "roster") return ok({ kind: "roster", result: importRoster(table.value) });
  return ok({ kind: "questions", result: importQuestions(table.value, req.defaults, sortableIds()) });
}
