/**
 * @file 05-source/backend/server/src/core/excel/read-careers-workbook.ts
 * @purpose Đọc tệp Excel MỘT nghề (bố cục của careers-workbook) → CareerDoc + danh sách lỗi theo trang/dòng (mã lý do ổn định, admin dịch): thiếu trang, sai tiêu đề, công thức, ô trống bắt buộc, quá dài, mã bài không có/trùng, người nói ≠ A/B, màu/cấp sai; còn lỗi → doc null. Giới hạn tệp + chống zip bomb dùng chung read-sheet. Mã bài trống → tạo từ tên bài.
 * @exports readCareerWorkbook, CareerRead, slugOf
 * @reuses core/excel/read-sheet (openWorkbook, sheetRows), careers-workbook (bố cục trang/cột/trường), @classplay/schemas (careerDocSchema, CAREER_SLUG, CAREER_COLORS, ZH_LEVELS)
 * @standards SEC-25 (tệp là dữ liệu: giới hạn, không công thức, Zod cuối cùng), CC-05 (Result), rule 7 (không đoán nội dung)
 * @change openspec/changes/add-career-content
 */
import { CAREER_COLORS, CAREER_FILE_MAX, CAREER_SLUG, careerDocSchema, ok, ZH_LEVELS, type CareerDoc, type CareerProblem, type Result } from "@classplay/schemas";
import type ExcelJS from "exceljs";
import { CAREER_FIELDS, CAREER_SHEET_DEFS, CAREER_SHEETS, type SheetKey } from "./careers-workbook";
import { openWorkbook, sheetRows, type ReadProblem, type SheetRow } from "./read-sheet";

/** Kết quả đọc: nghề (null nếu còn lỗi) + lỗi. */
export interface CareerRead { readonly doc: CareerDoc | null; readonly problems: readonly CareerProblem[] }

type Meta = CareerDoc["meta"];
type Lesson = CareerDoc["pack"]["lessons"][number] & { title: string; titleZh: string; summary: string };
type Rows = ReadonlyMap<SheetKey, readonly SheetRow[]>;
/** Vị trí một ô: trang, dòng, tên trường (để báo lỗi). */
interface At { readonly sheet: string; readonly row: number; readonly field: string }

const SHORT = 120;
const MID = 600;
const ICON_MAX = 8;
const MAX_PROBLEMS = 200;
const SLUG_MAX = 40;
const MAX_ZOD_ISSUES = 10;
const COLOR_ALIASES: ReadonlyMap<string, string> = new Map([["xanh trời", "sky"], ["san hô", "coral"], ["cam", "orange"], ["xanh lá", "grass"]]);
const norm = (s: string): string => s.normalize("NFC").trim().toLowerCase();
const COLORS: ReadonlySet<string> = new Set(CAREER_COLORS);
const LEVEL_SET: ReadonlySet<string> = new Set(ZH_LEVELS);
const isColor = (c: string): c is Meta["color"] => COLORS.has(c);
const isLevel = (l: string): l is Meta["level"] => LEVEL_SET.has(l);

/** Mã từ tên (bỏ dấu tiếng Việt, chữ thường, nối gạch ngang). */
export function slugOf(title: string): string {
  return title.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/gu, "d").toLowerCase().replace(/[^a-z0-9]+/gu, "-").replace(/^-+|-+$/gu, "").slice(0, SLUG_MAX);
}

/** Bộ gom lỗi (có trần) + kiểm ô chữ. */
class Problems {
  readonly list: CareerProblem[] = [];
  add(sheet: string, row: number, reason: string, detail = ""): void { if (this.list.length < MAX_PROBLEMS) this.list.push({ sheet, row, reason, detail: detail.slice(0, MAX_PROBLEMS) }); }
  /** Ô chữ: bắt buộc (mặc định) / quá dài → lỗi; trả chữ đã cắt khoảng trắng. */
  text(at: At, value: string, opts: { readonly max?: number; readonly required?: boolean } = {}): string {
    const v = value.trim();
    const max = opts.max ?? SHORT;
    if ((opts.required ?? true) && !v) this.add(at.sheet, at.row, "required", at.field);
    else if (v.length > max) this.add(at.sheet, at.row, "too_long", at.field);
    return v.slice(0, max);
  }
}

/** Một trang theo tên (so không phân biệt hoa thường, chuẩn NFC). */
const sheetOf = (wb: ExcelJS.Workbook, name: string): ExcelJS.Worksheet | undefined => wb.worksheets.find((ws) => norm(ws.name) === norm(name));

/** Các dòng của mọi trang dữ liệu (thiếu trang Nghề/Bài hoặc sai bố cục → lỗi; trang nội dung thiếu = rỗng). */
function readAll(wb: ExcelJS.Workbook, p: Problems): Rows {
  const out = new Map<SheetKey, readonly SheetRow[]>();
  for (const def of CAREER_SHEET_DEFS) {
    const ws = sheetOf(wb, def.name);
    if (!ws) { if (def.key === "career" || def.key === "lessons") p.add(def.name, 0, "missing_sheet"); continue; }
    const rows = sheetRows(ws, def.columns.map((c) => c.name));
    if (rows.ok) out.set(def.key, rows.value); else p.add(def.name, 1, rows.error);
  }
  return out;
}

/** Màu (chấp nhận tên tiếng Việt) và cấp ("HSK 4", "7–9") của trang Nghề. */
function colorAndLevel(get: (label: string) => { v: string; row: number }, p: Problems): { color: Meta["color"]; level: Meta["level"] } {
  const s = CAREER_SHEETS.career;
  const color = get(CAREER_FIELDS.color);
  const c = COLOR_ALIASES.get(norm(color.v)) ?? norm(color.v);
  if (!isColor(c)) p.add(s, color.row, "bad_color", color.v);
  const level = get(CAREER_FIELDS.level);
  const lv = norm(level.v).replace(/^hsk\s*/u, "").replace("–", "-");
  if (!isLevel(lv)) p.add(s, level.row, "bad_level", level.v);
  return { color: isColor(c) ? c : "sky", level: isLevel(lv) ? lv : "1" };
}

/** Trang "Nghề" → mục chỉ mục (chưa có bài). */
function careerMeta(rows: readonly SheetRow[], p: Problems): Meta {
  const s = CAREER_SHEETS.career;
  const byLabel = new Map(rows.map((r) => [norm(r.cells[0] ?? ""), r]));
  const get = (label: string): { v: string; row: number } => { const r = byLabel.get(norm(label)); return { v: (r?.cells[1] ?? "").trim(), row: r?.row ?? 0 }; };
  const at = (label: string): At => ({ sheet: s, row: get(label).row, field: label });
  const id = get(CAREER_FIELDS.id);
  if (!CAREER_SLUG.test(id.v)) p.add(s, id.row, "bad_career_id", id.v);
  return {
    id: id.v, title: p.text(at(CAREER_FIELDS.title), get(CAREER_FIELDS.title).v), titleZh: p.text(at(CAREER_FIELDS.titleZh), get(CAREER_FIELDS.titleZh).v, { required: false }),
    icon: p.text(at(CAREER_FIELDS.icon), get(CAREER_FIELDS.icon).v || "💼", { max: ICON_MAX }), ...colorAndLevel(get, p),
    summary: p.text(at(CAREER_FIELDS.summary), get(CAREER_FIELDS.summary).v, { max: MID, required: false }), lessons: [],
  };
}

/** Một dòng của trang Bài → bài rỗng (null = mã sai). */
function lessonOf(r: SheetRow, p: Problems): Lesson | null {
  const s = CAREER_SHEETS.lessons;
  const [rawId = "", title = "", titleZh = "", summary = "", scenario = ""] = r.cells;
  const id = rawId.trim() || slugOf(title);
  if (!CAREER_SLUG.test(id)) { p.add(s, r.row, "bad_lesson_id", rawId || title); return null; }
  const at = (field: string): At => ({ sheet: s, row: r.row, field });
  return {
    id, title: p.text(at("Tên bài"), title), titleZh: p.text(at("Tên tiếng Trung"), titleZh, { required: false }), summary: p.text(at("Tóm tắt"), summary, { max: MID, required: false }),
    scenario: p.text(at("Tình huống"), scenario, { max: MID, required: false }), vocab: [], phrases: [], dialogue: [],
  };
}

/** Trang "Bài" → các bài rỗng theo thứ tự (mã trùng → lỗi). */
function lessonsOf(rows: readonly SheetRow[], p: Problems): Map<string, Lesson> {
  const out = new Map<string, Lesson>();
  for (const r of rows) {
    const l = lessonOf(r, p);
    if (l && out.has(l.id)) p.add(CAREER_SHEETS.lessons, r.row, "duplicate_lesson", l.id);
    else if (l) out.set(l.id, l);
  }
  if (out.size === 0) p.add(CAREER_SHEETS.lessons, 0, "no_lessons");
  return out;
}

/** Bài của một dòng nội dung (mã bài phải có trong trang Bài). */
function lessonFor(lessons: ReadonlyMap<string, Lesson>, sheet: string, r: SheetRow, p: Problems): Lesson | null {
  const id = (r.cells[0] ?? "").trim();
  const l = lessons.get(id) ?? lessons.get(slugOf(id));
  if (!l) p.add(sheet, r.row, "unknown_lesson", id);
  return l ?? null;
}

/** Ba ô bắt buộc chữ Hán / pinyin / nghĩa của một dòng (rỗng nếu thiếu). */
function triple(sheet: string, r: SheetRow, cells: readonly string[], p: Problems): [string, string, string] {
  const at = (field: string): At => ({ sheet, row: r.row, field });
  const [zh = "", py = "", mean = ""] = cells;
  return [p.text(at("Chữ Hán"), zh), p.text(at("Pinyin"), py), p.text(at("Nghĩa"), mean)];
}
const full = (t: readonly string[]): boolean => t.every(Boolean);

/** Trang Từ vựng → vào bài. */
function fillVocab(rows: readonly SheetRow[], lessons: ReadonlyMap<string, Lesson>, p: Problems): void {
  const s = CAREER_SHEETS.vocab;
  for (const r of rows) {
    const l = lessonFor(lessons, s, r, p);
    const [, ...cells] = r.cells;
    const [zh, py, mean] = triple(s, r, cells, p);
    const [, , , rawType = ""] = cells;
    const type = p.text({ sheet: s, row: r.row, field: "Loại từ" }, rawType, { required: false });
    if (l && full([zh, py, mean])) l.vocab.push([zh, py, mean, type]);
  }
}

/** Trang Mẫu câu → vào bài. */
function fillPhrases(rows: readonly SheetRow[], lessons: ReadonlyMap<string, Lesson>, p: Problems): void {
  const s = CAREER_SHEETS.phrases;
  for (const r of rows) {
    const l = lessonFor(lessons, s, r, p);
    const t = triple(s, r, r.cells.slice(1), p);
    if (l && full(t)) l.phrases.push(t);
  }
}

/** Trang Hội thoại → vào bài (người nói A/B). */
function fillDialogue(rows: readonly SheetRow[], lessons: ReadonlyMap<string, Lesson>, p: Problems): void {
  const s = CAREER_SHEETS.dialogue;
  for (const r of rows) {
    const l = lessonFor(lessons, s, r, p);
    const [, who = "", ...rest] = r.cells;
    const speaker = who.trim().toUpperCase();
    if (speaker !== "A" && speaker !== "B") { p.add(s, r.row, "bad_speaker", who); continue; }
    const [zh, pinyin, meaning] = triple(s, r, rest, p);
    if (l && full([zh, pinyin, meaning])) l.dialogue.push({ speaker, zh, pinyin, meaning });
  }
}

/** Ráp + kiểm Zod lần cuối (giới hạn số dòng, khớp mã). */
function assemble(meta: Meta, lessons: ReadonlyMap<string, Lesson>, p: Problems): CareerDoc | null {
  const list = [...lessons.values()];
  const candidate = {
    meta: { ...meta, lessons: list.map((l) => ({ id: l.id, title: l.title, titleZh: l.titleZh, summary: l.summary })) },
    pack: { v: 1, kind: "career", id: meta.id, lessons: list.map((l) => ({ id: l.id, scenario: l.scenario, vocab: l.vocab, phrases: l.phrases, dialogue: l.dialogue })) },
  };
  const parsed = careerDocSchema.safeParse(candidate);
  if (!parsed.success) for (const i of parsed.error.issues.slice(0, MAX_ZOD_ISSUES)) p.add("", 0, "invalid", i.path.join(".") + ": " + i.message);
  return p.list.length === 0 && parsed.success ? parsed.data : null;
}

/** Đọc tệp Excel một nghề. Lỗi cả tệp (quá lớn, không phải xlsx, zip bomb) → err; lỗi nội dung → problems. */
export async function readCareerWorkbook(bytes: Uint8Array): Promise<Result<CareerRead, ReadProblem>> {
  const wb = await openWorkbook(bytes, CAREER_FILE_MAX);
  if (!wb.ok) return wb;
  const p = new Problems();
  const all = readAll(wb.value, p);
  const meta = careerMeta(all.get("career") ?? [], p);
  const lessons = lessonsOf(all.get("lessons") ?? [], p);
  fillVocab(all.get("vocab") ?? [], lessons, p);
  fillPhrases(all.get("phrases") ?? [], lessons, p);
  fillDialogue(all.get("dialogue") ?? [], lessons, p);
  return ok({ doc: assemble(meta, lessons, p), problems: p.list });
}
