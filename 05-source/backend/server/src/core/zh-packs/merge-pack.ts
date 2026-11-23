/**
 * @file 05-source/backend/server/src/core/zh-packs/merge-pack.ts
 * @purpose Đọc gói tĩnh HSK/Ngữ pháp theo packKey (không path traversal), gộp với bản sửa/thêm/xoá mềm từ DB, cấp mã mới cho mục thêm tay và lọc + phân trang nhẹ cho bảng Admin
 * @exports packFileOf, loadBaseItems, mergePackItems, nextCustomItemId, filterAndPage, packEditsVersion
 * @reuses @classplay/schemas (isGrammarPackKey, zhPackGrammarPayloadSchema, zhPackVocabPayloadSchema), core/zh/pack-files
 * @standards SEC-07, SEC-24, CC-01, PERFORMANCE
 * @change openspec/changes/add-admin-hsk-cms
 */
import { createHash } from "node:crypto";
import {
  isGrammarPackKey, ZH_DETAIL_CHUNK, zhPackGrammarPayloadSchema, zhPackVocabPayloadSchema,
  type ZhPackEditRow, type ZhPackItem, type ZhPackPayload,
} from "@classplay/schemas";
import { readPackFile } from "../zh/pack-files";

const CUSTOM_ID_BASE = 1_000_000;
const VERSION_HEX_LEN = 16;

/** Tên tệp tĩnh tương ứng với packKey đã kiểm regex. */
export function packFileOf(packKey: string): string {
  const [head, second, third] = packKey.split(":");
  if (head === "grammar" && second) return `grammar-${second}.json`;
  if (head === "vocab" && second && third) return `vocab-${second}-${third}.json`;
  return "";
}

/** Chuyển giá trị bất kỳ về chuỗi an toàn. */
const asStr = (v: unknown): string => (typeof v === "string" ? v : "");

/** Chuyển 1 dòng mảng từ gói tĩnh sang ZhPackItem. */
function rowToItem(row: readonly unknown[], grammar: boolean): ZhPackItem | null {
  const [rawId, c1, c2, c3, c4, c5, c6] = row;
  if (typeof rawId !== "number" || rawId < 0) return null;
  const payload: ZhPackPayload = grammar
    ? { title: asStr(c1), explanation: asStr(c2), examples: asStr(c3) }
    : { zh: asStr(c1), pinyin: asStr(c2), hanViet: asStr(c3), meaning: asStr(c4), wordType: asStr(c5), lesson: asStr(c6) };
  return { id: rawId, source: "base", payload };
}

/** Ví dụ + cách dùng của từng từ trong các tệp chi tiết `vocab-…-d{n}.json` (khúc ZH_DETAIL_CHUNK dòng) — để Admin thấy và sửa được nội dung học viên đang xem. */
async function loadDetails(dir: string, indexFile: string, rowCount: number): Promise<ReadonlyMap<number, { readonly examples: string; readonly usage: string }>> {
  const stem = indexFile.replace(/\.json$/u, "");
  const parts = Math.ceil(rowCount / ZH_DETAIL_CHUNK);
  const files = await Promise.all(Array.from({ length: parts }, (_, n) => readPackFile(dir, `${stem}-d${String(n)}.json`)));
  const out = new Map<number, { readonly examples: string; readonly usage: string }>();
  for (const f of files) for (const [id, ex, us] of f?.rows ?? []) if (typeof id === "number") out.set(id, { examples: asStr(ex), usage: asStr(us) });
  return out;
}

/** Thêm ví dụ / cách dùng (nếu có) vào payload từ vựng. */
function withDetail(item: ZhPackItem, d: { readonly examples: string; readonly usage: string } | undefined): ZhPackItem {
  if (!d || !("zh" in item.payload)) return item;
  return { ...item, payload: { ...item.payload, ...(d.examples ? { examples: d.examples } : {}), ...(d.usage ? { usage: d.usage } : {}) } };
}

/** Đọc toàn bộ mục gốc từ gói tĩnh (trả mảng rỗng nếu gói chưa có); từ vựng kèm ví dụ + cách dùng từ tệp chi tiết. */
export async function loadBaseItems(dir: string, packKey: string): Promise<ZhPackItem[]> {
  const file = packFileOf(packKey);
  if (!file) return [];
  const pack = await readPackFile(dir, file);
  if (!pack) return [];
  const grammar = isGrammarPackKey(packKey);
  const details = grammar ? new Map<number, { readonly examples: string; readonly usage: string }>() : await loadDetails(dir, file, pack.rows.length);
  const out: ZhPackItem[] = [];
  for (const row of pack.rows) {
    const item = rowToItem(row, grammar);
    if (item) out.push(withDetail(item, details.get(item.id)));
  }
  return out;
}

/** Kiểm payload bản sửa từ DB đúng loại gói. */
function parseEditPayload(packKey: string, raw: Record<string, unknown>): ZhPackPayload | null {
  const schema = isGrammarPackKey(packKey) ? zhPackGrammarPayloadSchema : zhPackVocabPayloadSchema;
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/** Gộp gói tĩnh + bản ghi đè từ DB (bảo toàn thứ tự gốc, mục mới thêm xếp cuối). `keepDeleted` = bảng Admin: mục gốc đã xoá mềm vẫn hiện (source "deleted") để khôi phục; xuất/nhập Excel thì bỏ. */
export function mergePackItems(packKey: string, base: readonly ZhPackItem[], edits: readonly ZhPackEditRow[], keepDeleted = false): {
  readonly items: ZhPackItem[]; readonly editedCount: number; readonly deletedCount: number;
} {
  const editMap = new Map(edits.map((e) => [e.itemId, e]));
  const items: ZhPackItem[] = [];
  let editedCount = 0;
  let deletedCount = 0;
  for (const b of base) {
    const e = editMap.get(b.id);
    if (!e) { items.push(b); continue; }
    editMap.delete(b.id);
    if (e.op === "delete") { deletedCount += 1; if (keepDeleted) items.push({ ...b, source: "deleted" }); continue; }
    const payload = parseEditPayload(packKey, e.payload);
    if (payload) { editedCount += 1; items.push({ id: b.id, source: "edited", payload }); }
    else items.push(b);
  }
  for (const e of editMap.values()) {
    if (e.op !== "upsert") continue;
    const payload = parseEditPayload(packKey, e.payload);
    if (payload) { editedCount += 1; items.push({ id: e.itemId, source: "added", payload }); }
  }
  return { items, editedCount, deletedCount };
}

/** Sinh mã mới (≥ 1 000 000) cho mục admin thêm tay để không trùng mã gói tĩnh. */
export function nextCustomItemId(base: readonly ZhPackItem[], edits: readonly ZhPackEditRow[]): number {
  let maxId = CUSTOM_ID_BASE;
  for (const b of base) if (b.id > maxId) maxId = b.id;
  for (const e of edits) if (e.itemId > maxId) maxId = e.itemId;
  return maxId + 1;
}

/** Chữ tìm kiếm của một mục. */
function searchHaystack(item: ZhPackItem): string {
  const p = item.payload;
  return "zh" in p
    ? `${String(item.id)} ${p.zh} ${p.pinyin} ${p.hanViet} ${p.meaning} ${p.wordType} ${p.lesson}`.toLowerCase()
    : `${String(item.id)} ${p.title} ${p.explanation} ${p.examples}`.toLowerCase();
}

/** Lọc theo từ khoá và cắt trang nhẹ (page 1-based). */
export function filterAndPage(items: readonly ZhPackItem[], q: string, page: number, pageSize: number): {
  readonly total: number; readonly items: ZhPackItem[];
} {
  const needle = q.trim().toLowerCase();
  const matched = needle ? items.filter((it) => searchHaystack(it).includes(needle)) : items;
  const start = (page - 1) * pageSize;
  return { total: matched.length, items: matched.slice(start, start + pageSize) };
}

/** Mã phiên bản ngắn (ETag) của danh sách bản sửa — băm thẳng từ dữ liệu DB mỗi lần (không đệm theo tiến trình → nhiều máy chủ / sửa từ nơi khác vẫn không trả bản cũ). */
export function packEditsVersion(packKey: string, edits: readonly ZhPackEditRow[]): string {
  return createHash("sha256").update(packKey).update(JSON.stringify(edits)).digest("hex").slice(0, VERSION_HEX_LEN);
}
