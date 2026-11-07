/**
 * @file 05-source/backend/server/src/core/cache/zh-words-cache.ts
 * @purpose Bộ đệm trong bộ nhớ cho danh sách từ admin công khai (GET /api/public/zh-words): tối đa một lần đọc DB mỗi 60 s dù bị gọi dồn; admin thêm/xoá từ → xoá đệm ngay
 * @exports cachedZhWords, invalidateZhWords, ZH_WORDS_TTL_MS
 * @reuses -
 * @standards SEC-23 (chống DoS endpoint công khai), PERFORMANCE §3
 * @change openspec/changes/zh-learning-plus
 */

/** Thời gian giữ đệm. */
export const ZH_WORDS_TTL_MS = 60_000;

let entry: { readonly at: number; readonly value: Promise<unknown> } | null = null;

/** Giá trị đệm hoặc tải mới (gộp các yêu cầu đồng thời vào một lần đọc). */
export function cachedZhWords<T>(now: number, load: () => Promise<T>): Promise<T> {
  if (entry && now - entry.at < ZH_WORDS_TTL_MS) return entry.value.then((v) => v as T); // eslint-disable-line @typescript-eslint/consistent-type-assertions -- một khoá, một kiểu (chỉ get-zh-words ghi)
  const value = load();
  entry = { at: now, value };
  value.catch(() => { entry = null; });
  return value;
}

/** Xoá đệm (sau khi admin ghi). */
export function invalidateZhWords(): void {
  entry = null;
}
