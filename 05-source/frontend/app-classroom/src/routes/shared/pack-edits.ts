/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/pack-edits.ts
 * @purpose Áp bản sửa của quản trị (CMS Nội dung HSK — app.zh_pack_edits) lên gói từ vựng / ngữ pháp khi học viên nạp gói: sửa → thay nội dung dòng, xoá mềm → bỏ dòng, thêm → nối cuối (bản xem trước của cấp khoá KHÔNG nhận mục thêm). Không mạng / máy chủ chậm / dữ liệu lạ → giữ nguyên gói tĩnh (học offline vẫn chạy). Nạp lười từ zh-store (không vào JS khung)
 * @exports packKeyOf, detailFileOf, applyPackEdits, applyDetailEdits, isAddedPartFile, withPackEdits
 * @reuses @classplay/schemas (getZhPackEditsContract.response, zhPackVocabPayloadSchema, zhPackGrammarPayloadSchema)
 * @standards SEC-24 (dữ liệu máy chủ là DATA — kiểm Zod từng dòng), PERFORMANCE (ETag/304 qua bộ đệm HTTP, hết giờ 4 s), offline-first
 * @change openspec/changes/add-admin-hsk-cms
 */
import { getZhPackEditsContract, ZH_ADDED_PART, ZH_DETAIL_CHUNK, zhPackGrammarPayloadSchema, zhPackVocabPayloadSchema, type ZhPackEditRow } from "@classplay/schemas";

const VOCAB_FILE = /^vocab-(tu_vung_mau|luong_tu|dong_tu_ly_hop|tu_thuong_mai)-(1|2|3|4|5|6|7-9)\.json$/u;
const GRAMMAR_FILE = /^grammar-(1|2|3|4|5|6|7-9)\.json$/u;
const DETAIL_FILE = /^vocab-(tu_vung_mau|luong_tu|dong_tu_ly_hop|tu_thuong_mai)-(1|2|3|4|5|6|7-9)-(d|e)(\d{1,4})\.json$/u;
const EDITS_TIMEOUT_MS = 4000;
/** Nhớ bản sửa của một gói trong 60 s: tệp chỉ mục + các tệp chi tiết của cùng gói chỉ hỏi máy chủ một lần (mở lại sau 1 phút → thấy bản sửa mới). */
const EDITS_TTL_MS = 60_000;
/** Mã từ quản trị thêm tay bắt đầu từ đây (khớp máy chủ). */
const CUSTOM_ID_BASE = 1_000_000;
/** Số cột của dòng chỉ mục từ vựng (id … bài) — cột sau đó là khúc chi tiết. */
const VOCAB_COLS = 7;

/** Mã gói CMS của tệp chỉ mục (null = tệp không chỉnh được qua CMS, ví dụ tệp chi tiết -d0/-e0). */
export function packKeyOf(file: string): string | null {
  const v = VOCAB_FILE.exec(file);
  if (v) return `vocab:${v[1] ?? ""}:${v[2] ?? ""}`;
  const g = GRAMMAR_FILE.exec(file);
  return g ? `grammar:${g[1] ?? ""}` : null;
}

/** Tệp chi tiết (-d) / ví dụ luyện tập (-e) của gói từ vựng: mã gói, loại, khúc; khác → null. */
export function detailFileOf(file: string): { readonly key: string; readonly kind: "d" | "e"; readonly deck: string; readonly level: string; readonly part: number } | null {
  const m = DETAIL_FILE.exec(file);
  if (!m) return null;
  const [, deck = "", level = "", kind, part = "0"] = m;
  return { key: `vocab:${deck}:${level}`, kind: kind === "e" ? "e" : "d", deck, level, part: Number(part) };
}

/** Tệp của khúc "ảo" (từ thêm tay) — không có trên máy chủ tĩnh, dựng từ bản sửa. */
export const isAddedPartFile = (file: string): boolean => detailFileOf(file)?.part === ZH_ADDED_PART;

/** Nội dung dòng (bỏ cột id) từ payload đã kiểm; null = payload hỏng → giữ dòng gốc. */
function cellsOf(grammar: boolean, payload: Readonly<Record<string, unknown>>): unknown[] | null {
  if (grammar) {
    const g = zhPackGrammarPayloadSchema.safeParse(payload);
    return g.success ? [g.data.title, g.data.explanation, g.data.examples] : null;
  }
  const v = zhPackVocabPayloadSchema.safeParse(payload);
  return v.success ? [v.data.zh, v.data.pinyin, v.data.hanViet, v.data.meaning, v.data.wordType, v.data.lesson] : null;
}

type EditOpts = { readonly grammar: boolean; readonly preview: boolean };

/** Một dòng gốc sau khi áp bản sửa của nó (undefined = bị xoá mềm). Từ vựng: thêm cột 8 = khúc chi tiết gốc (xoá / thêm dòng không làm lệch ví dụ của từ khác). */
function patchRow(row: unknown, e: ZhPackEditRow | undefined, grammar: boolean, part: number): unknown {
  if (e?.op === "delete") return undefined;
  const cells = e ? cellsOf(grammar, e.payload) : null;
  const base: unknown = cells && e ? [e.itemId, ...cells] : row;
  if (grammar || !Array.isArray(base)) return base;
  const head: unknown[] = base.slice(0, VOCAB_COLS);
  return [...head, part];
}

/** Áp bản sửa lên các dòng gói (thuần). `preview` = bản xem trước của cấp khoá → không nối mục thêm. */
export function applyPackEdits(rows: readonly unknown[], edits: readonly ZhPackEditRow[], opts: EditOpts): unknown[] {
  const left = new Map(edits.map((e) => [e.itemId, e]));
  const out: unknown[] = [];
  rows.forEach((row, i) => {
    const id: unknown = Array.isArray(row) ? row[0] : undefined;
    const e = typeof id === "number" ? left.get(id) : undefined;
    if (e) left.delete(e.itemId);
    const next = patchRow(row, e, opts.grammar, Math.floor(i / ZH_DETAIL_CHUNK));
    if (next !== undefined) out.push(next);
  });
  if (opts.preview) return out;
  for (const e of left.values()) {
    const cells = e.op === "upsert" ? cellsOf(opts.grammar, e.payload) : null;
    if (cells) out.push(opts.grammar ? [e.itemId, ...cells] : [e.itemId, ...cells, ZH_ADDED_PART]);
  }
  return out;
}

/** Ví dụ + cách dùng quản trị nhập cho một từ (chỉ trường có mặt trong payload; rỗng = xoá). */
function detailOverride(e: ZhPackEditRow): { readonly examples?: string; readonly usage?: string } | null {
  if (e.op !== "upsert") return null;
  const v = zhPackVocabPayloadSchema.safeParse(e.payload);
  if (!v.success || (v.data.examples === undefined && v.data.usage === undefined)) return null;
  return { ...(v.data.examples === undefined ? {} : { examples: v.data.examples }), ...(v.data.usage === undefined ? {} : { usage: v.data.usage }) };
}

/** Áp ví dụ / cách dùng của quản trị lên dòng tệp chi tiết [id, ví dụ, cách dùng] (thuần). Khúc "ảo" → dựng từ các từ thêm tay. */
export function applyDetailEdits(rows: readonly unknown[], edits: readonly ZhPackEditRow[], part: number): unknown[] {
  const over = new Map(edits.flatMap((e) => { const d = detailOverride(e); return d ? [[e.itemId, d] as const] : []; }));
  if (part === ZH_ADDED_PART) {
    return [...over].filter(([id]) => id >= CUSTOM_ID_BASE).slice(0, ZH_DETAIL_CHUNK).map(([id, d]) => [id, d.examples ?? "", d.usage ?? ""]);
  }
  return rows.map((row) => {
    if (!Array.isArray(row)) return row;
    const cols: readonly unknown[] = row;
    const [id, example, usage] = cols;
    const d = typeof id === "number" ? over.get(id) : undefined;
    return d ? [id, d.examples ?? example, d.usage ?? usage] : cols;
  });
}

/** Tệp của khúc "ảo": chi tiết = ví dụ / cách dùng của từ thêm tay; ví dụ luyện tập = rỗng (dựng ở bước build). */
async function addedPartPack(d: NonNullable<ReturnType<typeof detailFileOf>>): Promise<unknown> {
  const rows = d.kind === "d" ? applyDetailEdits([], await editsOf(d.key), d.part) : [];
  return { v: 1, kind: d.kind === "d" ? "vocab-detail" : "vocab-examples", deck: d.deck, level: d.level, part: d.part, rows };
}

const memo = new Map<string, { readonly at: number; readonly edits: Promise<readonly ZhPackEditRow[]> }>();

/** Bản sửa của một gói, nhớ EDITS_TTL_MS (tệp chỉ mục + chi tiết cùng gói dùng chung một lần hỏi). */
function editsOf(key: string): Promise<readonly ZhPackEditRow[]> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < EDITS_TTL_MS) return hit.edits;
  const edits = fetchEdits(key);
  memo.set(key, { at: Date.now(), edits });
  return edits;
}

/** Hỏi bản sửa của một gói (lỗi / hết giờ / dữ liệu lạ → []). */
async function fetchEdits(key: string): Promise<readonly ZhPackEditRow[]> {
  try {
    const res = await fetch("/api/public/zh-pack-edits/" + encodeURIComponent(key), { signal: AbortSignal.timeout(EDITS_TIMEOUT_MS) });
    if (!res.ok) return [];
    const parsed = getZhPackEditsContract.response.safeParse(await res.json());
    return parsed.success ? parsed.data.edits : [];
  } catch {
    return [];
  }
}

/** Tệp chi tiết / ví dụ luyện tập sau khi áp bản sửa; khúc "ảo" (body = null) → dựng mới. */
async function withDetailEdits(file: string, body: unknown): Promise<unknown> {
  const d = detailFileOf(file);
  if (!d) return body;
  if (d.part === ZH_ADDED_PART) return addedPartPack(d);
  if (d.kind === "e" || typeof body !== "object" || body === null || !("rows" in body) || !Array.isArray(body.rows)) return body;
  const edits = await editsOf(d.key);
  return edits.length === 0 ? body : { ...body, rows: applyDetailEdits(body.rows, edits, d.part) };
}

/** Gói `body` của tệp `file` sau khi áp bản sửa (tệp không thuộc CMS → trả nguyên). Tệp chi tiết: ví dụ / cách dùng của quản trị; khúc "ảo" của từ thêm tay: dựng từ bản sửa (body = null). */
export async function withPackEdits(file: string, body: unknown): Promise<unknown> {
  const key = packKeyOf(file);
  if (!key) return withDetailEdits(file, body);
  if (typeof body !== "object" || body === null || !("rows" in body) || !Array.isArray(body.rows)) return body;
  const edits = await editsOf(key);
  if (edits.length === 0) return body;
  const preview = "preview" in body && body.preview === true;
  return { ...body, rows: applyPackEdits(body.rows, edits, { grammar: key.startsWith("grammar:"), preview }) };
}
