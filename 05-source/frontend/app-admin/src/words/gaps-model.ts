/**
 * @file 05-source/frontend/app-admin/src/words/gaps-model.ts
 * @purpose Logic thuần của "Từ còn thiếu": nạp tệp danh sách (cùng nguồn, giới hạn kích thước → JSON → parseWith + Zod), lọc theo trường còn thiếu + tìm (chữ Hán/pinyin không dấu/Hán Việt), ẩn từ đã lưu, phân trang, chuyển một hàng thành bản nháp form từ
 * @exports GapMissing, GAP_FILTERS, GAP_PAGE, GapView, loadGaps, matchGaps, filterGaps, draftOf, missingOf
 * @reuses @classplay/schemas (parseWith, zhGapsSchema, ZhGapRow, ZhWordInput, Result)
 * @standards SEC-24 (tệp là DATA: trần kích thước, Zod), CC-05 (Result), TS-02
 * @change openspec/changes/add-dictionary-gaps
 */
import { err, ok, parseWith, zhGapsSchema, type Result, type ZhGapRow, type ZhGaps, type ZhWordInput } from "@classplay/schemas";

/** Trường còn thiếu dùng để lọc. */
export type GapMissing = "all" | "meaning" | "pinyin" | "hanViet" | "wordType";
/** Thứ tự nút lọc. */
export const GAP_FILTERS: readonly GapMissing[] = ["all", "meaning", "hanViet", "wordType", "pinyin"];
/** Số dòng mỗi trang. */
export const GAP_PAGE = 50;
/** Một trang đã lọc. */
export interface GapView { readonly rows: readonly ZhGapRow[]; readonly total: number; readonly pages: number }

const MAX_CHARS = 12_000_000;
const MARKS = /\p{M}/gu;
const fold = (s: string): string => s.normalize("NFD").replace(MARKS, "").toLowerCase().replace(/\s+/g, "");

/** Nạp danh sách (fetch tiêm vào để test). */
export async function loadGaps(url: string, fetcher: (u: string) => Promise<Response> = (u) => fetch(u)): Promise<Result<ZhGaps, "network" | "invalid">> {
  try {
    const res = await fetcher(url);
    if (!res.ok) return err("network");
    const text = await res.text();
    if (text.length > MAX_CHARS) return err("invalid");
    const parsed = parseWith(zhGapsSchema, JSON.parse(text));
    return parsed.ok ? ok(parsed.value) : err("invalid");
  } catch {
    return err("network");
  }
}

/** Các trường còn trống của một hàng. */
export function missingOf(r: ZhGapRow): readonly Exclude<GapMissing, "all">[] {
  const [, pinyin, hanViet, wordType, meaning] = r;
  const out: Exclude<GapMissing, "all">[] = [];
  if (!meaning) out.push("meaning");
  if (!pinyin) out.push("pinyin");
  if (!hanViet) out.push("hanViet");
  if (!wordType) out.push("wordType");
  return out;
}

/** Mọi hàng khớp bộ lọc (bỏ từ đã lưu) — dùng cho trang hiện tại và cho Xuất Excel. */
export function matchGaps(rows: readonly ZhGapRow[], saved: ReadonlySet<string>, f: { readonly missing: GapMissing; readonly query: string }): ZhGapRow[] {
  const q = fold(f.query);
  return rows.filter((r) => !saved.has(r[0])
    && (f.missing === "all" || missingOf(r).includes(f.missing))
    && (!q || r[0].includes(f.query.trim()) || fold(r[1]).includes(q) || fold(r[2]).includes(q)));
}

/** Lọc + tìm + bỏ từ đã lưu + cắt trang (trang ngoài phạm vi → trang cuối). */
export function filterGaps(rows: readonly ZhGapRow[], saved: ReadonlySet<string>, f: { readonly missing: GapMissing; readonly query: string; readonly page: number }): GapView {
  const { page } = f;
  const all = matchGaps(rows, saved, f);
  const pages = Math.max(1, Math.ceil(all.length / GAP_PAGE));
  const p = Math.min(Math.max(0, page), pages - 1);
  return { rows: all.slice(p * GAP_PAGE, (p + 1) * GAP_PAGE), total: all.length, pages };
}

/** Hàng → bản nháp form (điền sẵn pinyin, Hán Việt, loại từ, nghĩa đang có). */
export function draftOf(r: ZhGapRow): ZhWordInput {
  const [zh, pinyin, hanViet, wordType, meaning] = r;
  return { zh, pinyin, meaning, wordType, hanViet };
}
