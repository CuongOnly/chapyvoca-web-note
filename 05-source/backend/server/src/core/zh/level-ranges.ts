/**
 * @file 05-source/backend/server/src/core/zh/level-ranges.ts
 * @purpose Dải id tính "học xong 100%" của một cấp HSK, đọc từ manifest.json trong thư mục gói của máy chủ (cùng luật với trình duyệt: từ vựng bộ mẫu + mẫu câu + ngữ pháp có minId/maxId) — để api.learner_keep_level tự đếm, không tin số liệu từ trình duyệt
 * @exports LevelRange, levelRanges, readLevelRanges
 * @reuses @classplay/schemas (zhManifestSchema, ZhManifest)
 * @standards SEC-04, SEC-07 (tên tệp cố định, không đường dẫn từ ngoài), CC-05, ADR-0019
 * @change openspec/changes/add-kept-levels
 */
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { zhManifestSchema, type ZhManifest } from "@classplay/schemas";

/** Một dải id của một loại tiến độ. */
export interface LevelRange { readonly kind: "vocab" | "sentence" | "grammar"; readonly min: number; readonly max: number; readonly count: number }

const MANIFEST = "manifest.json";
const DECK = "tu_vung_mau";
const KIND_OF: Readonly<Record<string, LevelRange["kind"]>> = { "vocab-index": "vocab", sentences: "sentence", grammar: "grammar" };
const cache = new Map<string, { readonly mtimeMs: number; readonly manifest: ZhManifest | null }>(); // làm mới khi tệp đổi; tệp hỏng cũng đệm (không đọc lại mỗi yêu cầu)

/** Dải id của cấp (thuần, để test): rỗng = cấp không có dữ liệu. */
export function levelRanges(m: ZhManifest, level: string): LevelRange[] {
  const out: LevelRange[] = [];
  for (const p of m.packs) {
    const kind = KIND_OF[p.kind];
    if (!kind || p.level !== level || p.minId === undefined || p.maxId === undefined) continue;
    if (p.kind === "vocab-index" && p.deck !== DECK) continue;
    out.push({ kind, min: p.minId, max: p.maxId, count: p.count });
  }
  return out;
}

/** Đọc + kiểm manifest (null = hỏng). */
async function load(path: string): Promise<ZhManifest | null> {
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- thư mục gói do cấu hình máy chủ, tên tệp cố định
    const parsed = zhManifestSchema.safeParse(JSON.parse(await readFile(path, "utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Đọc manifest (đệm theo thư mục + thời điểm sửa tệp: cập nhật gói không cần khởi động lại) rồi lấy dải id của cấp; lỗi / thiếu tệp → [] (không giữ được = an toàn). */
export async function readLevelRanges(dir: string, level: string): Promise<LevelRange[]> {
  const path = join(dir, MANIFEST);
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- thư mục gói do cấu hình máy chủ, tên tệp cố định
  const mtimeMs = await stat(path).then((s) => s.mtimeMs, () => -1);
  if (mtimeMs < 0) return [];
  let hit = cache.get(dir);
  if (hit?.mtimeMs !== mtimeMs) { hit = { mtimeMs, manifest: await load(path) }; cache.set(dir, hit); }
  return hit.manifest ? levelRanges(hit.manifest, level) : [];
}
