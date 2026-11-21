/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/pack-edits.ts
 * @purpose Áp bản sửa của quản trị (CMS Nội dung HSK — app.zh_pack_edits) lên gói từ vựng / ngữ pháp khi học viên nạp gói: sửa → thay nội dung dòng, xoá mềm → bỏ dòng, thêm → nối cuối (bản xem trước của cấp khoá KHÔNG nhận mục thêm). Không mạng / máy chủ chậm / dữ liệu lạ → giữ nguyên gói tĩnh (học offline vẫn chạy). Nạp lười từ zh-store (không vào JS khung)
 * @exports packKeyOf, applyPackEdits, withPackEdits
 * @reuses @classplay/schemas (getZhPackEditsContract.response, zhPackVocabPayloadSchema, zhPackGrammarPayloadSchema)
 * @standards SEC-24 (dữ liệu máy chủ là DATA — kiểm Zod từng dòng), PERFORMANCE (ETag/304 qua bộ đệm HTTP, hết giờ 4 s), offline-first
 * @change openspec/changes/add-admin-hsk-cms
 */
import { getZhPackEditsContract, zhPackGrammarPayloadSchema, zhPackVocabPayloadSchema, type ZhPackEditRow } from "@classplay/schemas";

const VOCAB_FILE = /^vocab-(tu_vung_mau|luong_tu|dong_tu_ly_hop|tu_thuong_mai)-(1|2|3|4|5|6|7-9)\.json$/u;
const GRAMMAR_FILE = /^grammar-(1|2|3|4|5|6|7-9)\.json$/u;
const EDITS_TIMEOUT_MS = 4000;

/** Mã gói CMS của tệp chỉ mục (null = tệp không chỉnh được qua CMS, ví dụ tệp chi tiết -d0/-e0). */
export function packKeyOf(file: string): string | null {
  const v = VOCAB_FILE.exec(file);
  if (v) return `vocab:${v[1] ?? ""}:${v[2] ?? ""}`;
  const g = GRAMMAR_FILE.exec(file);
  return g ? `grammar:${g[1] ?? ""}` : null;
}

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

/** Một dòng gốc sau khi áp bản sửa của nó (undefined = bị xoá mềm). */
function patchRow(row: unknown, e: ZhPackEditRow | undefined, grammar: boolean): unknown {
  if (!e) return row;
  if (e.op === "delete") return undefined;
  const cells = cellsOf(grammar, e.payload);
  return cells ? [e.itemId, ...cells] : row;
}

/** Áp bản sửa lên các dòng gói (thuần). `preview` = bản xem trước của cấp khoá → không nối mục thêm. */
export function applyPackEdits(rows: readonly unknown[], edits: readonly ZhPackEditRow[], opts: EditOpts): unknown[] {
  const left = new Map(edits.map((e) => [e.itemId, e]));
  const out: unknown[] = [];
  for (const row of rows) {
    const id: unknown = Array.isArray(row) ? row[0] : undefined;
    const e = typeof id === "number" ? left.get(id) : undefined;
    if (e) left.delete(e.itemId);
    const next = patchRow(row, e, opts.grammar);
    if (next !== undefined) out.push(next);
  }
  if (opts.preview) return out;
  for (const e of left.values()) {
    const cells = e.op === "upsert" ? cellsOf(opts.grammar, e.payload) : null;
    if (cells) out.push([e.itemId, ...cells]);
  }
  return out;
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

/** Gói `body` của tệp `file` sau khi áp bản sửa (tệp không thuộc CMS → trả nguyên). */
export async function withPackEdits(file: string, body: unknown): Promise<unknown> {
  const key = packKeyOf(file);
  if (!key || typeof body !== "object" || body === null || !("rows" in body) || !Array.isArray(body.rows)) return body;
  const edits = await fetchEdits(key);
  if (edits.length === 0) return body;
  const preview = "preview" in body && body.preview === true;
  return { ...body, rows: applyPackEdits(body.rows, edits, { grammar: key.startsWith("grammar:"), preview }) };
}
