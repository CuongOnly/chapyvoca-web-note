/**
 * @file 05-source/backend/server/src/core/zh-packs/pack-xlsx.ts
 * @purpose Xuất & nhập tệp .xlsx cho CMS gói HSK (Từ vựng / Ly hợp / Lượng từ / Thương mại / Ngữ pháp): chống Excel formula injection khi xuất, tái sử dụng readSheet (chống zip bomb & công thức) khi nhập, phân loại new/changed/unchanged/rejected từng dòng
 * @exports VOCAB_COLUMNS, LEGACY_VOCAB_COLUMNS, GRAMMAR_COLUMNS, buildPackWorkbook, previewPackWorkbook, PackPreviewResult
 * @reuses exceljs, core/excel/read-sheet, @classplay/schemas
 * @standards SEC-25 (tệp tải lên là dữ liệu), CC-05 (Result), ADR-0013 §4
 * @change openspec/changes/add-admin-hsk-cms
 */
import {
  isGrammarPackKey, ok, zhPackGrammarPayloadSchema, zhPackVocabPayloadSchema,
  type Result, type ZhPackItem, type ZhPackPayload,
} from "@classplay/schemas";
import ExcelJS from "exceljs";
import { readSheet, type ReadProblem, type SheetRow } from "../excel/read-sheet";

/** Bố cục cột Excel cho gói Từ vựng / Ly hợp / Lượng từ / Thương mại (ví dụ + cách dùng = nội dung học viên thấy khi mở một từ). */
export const VOCAB_COLUMNS = ["id", "zh", "pinyin", "han_viet", "meaning", "word_type", "lesson", "examples", "usage"] as const;
/** Bố cục cũ (trước khi có ví dụ / cách dùng) — vẫn nhập được: giữ nguyên ví dụ hiện có của từng mã. */
export const LEGACY_VOCAB_COLUMNS = ["id", "zh", "pinyin", "han_viet", "meaning", "word_type", "lesson"] as const;
/** Bố cục cột Excel cho gói Ngữ pháp. */
export const GRAMMAR_COLUMNS = ["id", "title", "explanation", "examples"] as const;

const W_ID = 10; const W_SHORT = 14; const W_TYPE = 16; const W_HV = 18; const W_PY = 22; const W_TITLE = 32; const W_MEAN = 48; const W_LONG = 60;
const VOCAB_DEFS = [
  { header: "id", key: "id", width: W_ID }, { header: "zh", key: "zh", width: W_SHORT },
  { header: "pinyin", key: "pinyin", width: W_PY }, { header: "han_viet", key: "han_viet", width: W_HV },
  { header: "meaning", key: "meaning", width: W_MEAN }, { header: "word_type", key: "word_type", width: W_TYPE },
  { header: "lesson", key: "lesson", width: W_SHORT },
  { header: "examples", key: "examples", width: W_LONG }, { header: "usage", key: "usage", width: W_LONG },
];
const GRAMMAR_DEFS = [
  { header: "id", key: "id", width: W_ID }, { header: "title", key: "title", width: W_TITLE },
  { header: "explanation", key: "explanation", width: W_LONG }, { header: "examples", key: "examples", width: W_LONG },
];

/** Kết quả xem trước khi nhập Excel. */
export interface PackPreviewResult {
  readonly counts: { readonly added: number; readonly changed: number; readonly unchanged: number; readonly rejected: number };
  readonly rows: readonly { readonly row: number; readonly itemId: number | null; readonly label: string; readonly status: "new" | "changed" | "unchanged" | "rejected"; readonly reason: string | null }[];
  readonly accepted: readonly { readonly itemId: number; readonly op: "upsert"; readonly payload: ZhPackPayload }[];
}

interface ParsedItem {
  readonly itemId: number | null;
  readonly label: string;
  readonly payload: ZhPackPayload | null;
  readonly reason: string | null;
}

/** Thêm dấu ' nếu ô bắt đầu như công thức Excel (chống formula injection). */
function safeCell(s: string): string {
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

/** Tạo tệp .xlsx từ danh sách mục hiện hành của gói. */
export async function buildPackWorkbook(packKey: string, items: readonly ZhPackItem[]): Promise<Uint8Array<ArrayBuffer>> {
  const grammar = isGrammarPackKey(packKey);
  const wb = new ExcelJS.Workbook();
  wb.creator = "ChapyVoca";
  const ws = wb.addWorksheet(grammar ? "grammar" : "vocab", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = grammar ? GRAMMAR_DEFS : VOCAB_DEFS;
  for (const it of items) {
    const p = it.payload;
    if ("zh" in p) ws.addRow([it.id, safeCell(p.zh), safeCell(p.pinyin), safeCell(p.hanViet), safeCell(p.meaning), safeCell(p.wordType), safeCell(p.lesson), safeCell(p.examples ?? ""), safeCell(p.usage ?? "")]);
    else ws.addRow([it.id, safeCell(p.title), safeCell(p.explanation), safeCell(p.examples)]);
  }
  ws.getRow(1).font = { bold: true };
  return Uint8Array.from(new Uint8Array(await wb.xlsx.writeBuffer()));
}

/** Kiểm payload dòng ngữ pháp. */
function parseGrammarCells(cells: readonly string[], itemId: number | null): ParsedItem {
  const [, title = "", explanation = "", examples = ""] = cells;
  const r = zhPackGrammarPayloadSchema.safeParse({ title, explanation, examples });
  return r.success ? { itemId, label: title.trim(), payload: r.data, reason: null } : { itemId, label: title.trim(), payload: null, reason: "Thiếu tiêu đề hoặc giải thích ngữ pháp" };
}

/** Ví dụ + cách dùng hiện có (tệp Excel bố cục cũ không có hai cột này → giữ nguyên, không xoá). */
type Keep = ReadonlyMap<number, { readonly examples?: string | undefined; readonly usage?: string | undefined }>;

/** Ví dụ / cách dùng của dòng: bố cục mới → lấy từ ô (trống = không có); bố cục cũ → giữ của mã đó. */
function detailOf(cells: readonly string[], itemId: number | null, keep: Keep | null): { readonly examples?: string; readonly usage?: string } {
  const src = keep ? (itemId === null ? undefined : keep.get(itemId)) : { examples: cells[7], usage: cells[8] };
  return { ...(src?.examples ? { examples: src.examples } : {}), ...(src?.usage ? { usage: src.usage } : {}) };
}

/** Kiểm payload dòng từ vựng. */
function parseVocabCells(cells: readonly string[], itemId: number | null, keep: Keep | null): ParsedItem {
  const [, zh = "", pinyin = "", hanViet = "", meaning = "", wordType = "", lesson = ""] = cells;
  const r = zhPackVocabPayloadSchema.safeParse({ zh, pinyin, hanViet, meaning, wordType, lesson, ...detailOf(cells, itemId, keep) });
  return r.success ? { itemId, label: zh.trim(), payload: r.data, reason: null } : { itemId, label: zh.trim(), payload: null, reason: "Thiếu chữ Hán hoặc nghĩa tiếng Việt" };
}

/** Phân tích 1 dòng Excel thành id + payload đã kiểm Zod. */
function parseSheetItem(row: SheetRow, grammar: boolean, keep: Keep | null): ParsedItem {
  const idRaw = (row.cells[0] ?? "").trim();
  const parsedId = idRaw === "" ? null : Number(idRaw);
  if (parsedId !== null && (!Number.isInteger(parsedId) || parsedId < 0)) {
    return { itemId: null, label: (row.cells[1] ?? "").trim(), payload: null, reason: "Mã id phải là số nguyên ≥ 0 hoặc để trống" };
  }
  return grammar ? parseGrammarCells(row.cells, parsedId) : parseVocabCells(row.cells, parsedId, keep);
}

/** Đọc trang theo bố cục: ngữ pháp; từ vựng bố cục mới; không khớp → bố cục cũ + giữ ví dụ hiện có. */
async function readPackSheet(bytes: Uint8Array, grammar: boolean, current: readonly ZhPackItem[]): Promise<Result<{ readonly sheet: readonly SheetRow[]; readonly keep: Keep | null }, ReadProblem>> {
  if (grammar) { const g = await readSheet(bytes, GRAMMAR_COLUMNS); return g.ok ? ok({ sheet: g.value, keep: null }) : g; }
  const full = await readSheet(bytes, VOCAB_COLUMNS);
  if (full.ok || full.error !== "layout") return full.ok ? ok({ sheet: full.value, keep: null }) : full;
  const legacy = await readSheet(bytes, LEGACY_VOCAB_COLUMNS);
  if (!legacy.ok) return legacy;
  const keep: Keep = new Map(current.flatMap((it) => ("zh" in it.payload ? [[it.id, { examples: it.payload.examples, usage: it.payload.usage }] as const] : [])));
  return ok({ sheet: legacy.value, keep });
}

/** Đọc và phân loại từng dòng Excel (chưa ghi DB). */
export async function previewPackWorkbook(
  packKey: string, bytes: Uint8Array, current: readonly ZhPackItem[], startCustomId: number,
): Promise<Result<PackPreviewResult, ReadProblem>> {
  const grammar = isGrammarPackKey(packKey);
  const read = await readPackSheet(bytes, grammar, current);
  if (!read.ok) return read;
  const { sheet, keep } = read.value;
  const byId = new Map(current.map((it) => [it.id, JSON.stringify(it.payload)]));
  let nextId = startCustomId;
  let added = 0; let changed = 0; let unchanged = 0; let rejected = 0;
  const rows: { row: number; itemId: number | null; label: string; status: "new" | "changed" | "unchanged" | "rejected"; reason: string | null }[] = [];
  const accepted: { itemId: number; op: "upsert"; payload: ZhPackPayload }[] = [];
  for (const sr of sheet) {
    const p = parseSheetItem(sr, grammar, keep);
    if (!p.payload) { rejected += 1; rows.push({ row: sr.row, itemId: p.itemId, label: p.label, status: "rejected", reason: p.reason }); continue; }
    const oldJson = p.itemId !== null ? byId.get(p.itemId) : undefined;
    if (oldJson !== undefined) {
      if (oldJson === JSON.stringify(p.payload)) { unchanged += 1; rows.push({ row: sr.row, itemId: p.itemId, label: p.label, status: "unchanged", reason: null }); continue; }
      changed += 1;
      rows.push({ row: sr.row, itemId: p.itemId, label: p.label, status: "changed", reason: null });
      accepted.push({ itemId: p.itemId ?? nextId, op: "upsert", payload: p.payload });
      continue;
    }
    const assigned = p.itemId ?? nextId++;
    added += 1;
    rows.push({ row: sr.row, itemId: assigned, label: p.label, status: "new", reason: null });
    accepted.push({ itemId: assigned, op: "upsert", payload: p.payload });
  }
  return ok({ counts: { added, changed, unchanged, rejected }, rows, accepted });
}
