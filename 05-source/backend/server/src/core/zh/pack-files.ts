/**
 * @file 05-source/backend/server/src/core/zh/pack-files.ts
 * @purpose Đọc tệp gói tiếng Trung từ thư mục máy chủ (chỉ tên tệp đã kiểm, không đường dẫn) và giữ trong bộ đệm nhỏ theo thứ tự dùng gần nhất — gói khoá HSK 3+ không nằm trên hosting tĩnh nên máy chủ phục vụ
 * @exports PackFile, readPackFile
 * @reuses -
 * @standards SEC-07 (không đi ra ngoài thư mục), PERFORMANCE (đệm ≤ 40 tệp), ADR-0019
 * @change openspec/changes/add-paywall
 */
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";

/** Nội dung gói đã đọc (hình dạng tối thiểu để cắt bản xem trước). */
export interface PackFile { readonly v: 1; readonly kind: string; readonly part?: number; readonly rows: readonly (readonly unknown[])[]; readonly [k: string]: unknown }

const CACHE_FILES = 40;
const SAFE = /^[a-z0-9_-]{1,80}\.json$/u;
const cache = new Map<string, PackFile>();

/** Kiểm hình dạng tối thiểu. */
function isPack(x: unknown): x is PackFile {
  return typeof x === "object" && x !== null && "v" in x && x.v === 1 && "kind" in x && typeof x.kind === "string" && "rows" in x && Array.isArray(x.rows);
}

/** Đọc một tệp gói (null = không có / tên lạ / hỏng). */
export async function readPackFile(dir: string, file: string): Promise<PackFile | null> {
  if (!SAFE.test(file) || basename(file) !== file) return null;
  const key = dir + "|" + file;
  const hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return hit; } // dùng gần nhất lên cuối
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- thư mục gói do cấu hình máy chủ + tên tệp đã kiểm SAFE (không đường dẫn)
    const data: unknown = JSON.parse(await readFile(join(dir, file), "utf8"));
    if (!isPack(data)) return null;
    cache.set(key, data);
    if (cache.size > CACHE_FILES) { const oldest = cache.keys().next().value; if (oldest !== undefined) cache.delete(oldest); }
    return data;
  } catch {
    return null;
  }
}
