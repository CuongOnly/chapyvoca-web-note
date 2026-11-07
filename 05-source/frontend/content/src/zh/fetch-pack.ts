/**
 * @file 05-source/frontend/content/src/zh/fetch-pack.ts
 * @purpose Tải + kiểm MỘT tệp gói tiếng Trung cùng nguồn: chặn Content-Length/độ dài quá lớn → JSON → parseWith (chặn khoá độc, quá sâu) → Zod; dùng chung cho luồng chính và Worker từ điển
 * @exports fetchPack, ZhLoadError, ZhFetch, ZH_PACK_BASE
 * @reuses schemas (parseWith, Result)
 * @standards SEC-24 (gói là DATA), CC-05 (Result), rule 5 (chỉ cùng nguồn)
 * @change openspec/changes/zh-games-plus
 */
import { err, ok, parseWith, type Result } from "@classplay/schemas";
import type { z } from "zod";

/** Lỗi nạp gói. */
export type ZhLoadError = "network" | "too_large" | "invalid";
/** Hàm tải (mặc định fetch cùng nguồn; test truyền giả). */
export type ZhFetch = (url: string) => Promise<{ readonly ok: boolean; readonly text: () => Promise<string>; readonly headers?: { get(name: string): string | null } }>;
/** Thư mục gói trên web. */
export const ZH_PACK_BASE = "/packs/zh/";
const MAX_CHARS = 4_000_000;
/** Byte tối đa theo Content-Length (UTF-8: ≤ 4 byte/ký tự) — chặn trước khi đọc thân. */
const MAX_BYTES = MAX_CHARS * 4;

/** Tải + kiểm một tệp theo schema. */
export async function fetchPack<T>(fetcher: ZhFetch, file: string, schema: z.ZodType<T>): Promise<Result<T, ZhLoadError>> {
  let text: string;
  try {
    const res = await fetcher(ZH_PACK_BASE + file);
    if (!res.ok) return err("network");
    if (Number(res.headers?.get("content-length") ?? 0) > MAX_BYTES) return err("too_large");
    text = await res.text();
  } catch {
    return err("network");
  }
  if (text.length > MAX_CHARS) return err("too_large");
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return err("invalid"); }
  const parsed = parseWith(schema, raw);
  return parsed.ok ? ok(parsed.value) : err("invalid");
}
