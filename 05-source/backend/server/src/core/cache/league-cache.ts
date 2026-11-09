/**
 * @file 05-source/backend/server/src/core/cache/league-cache.ts
 * @purpose Đệm 30 s cho bảng thi đua công khai theo (kỳ, cấp, bạn là ai): gộp yêu cầu đồng thời vào một lần đọc, tối đa 64 khoá (xoá khoá cũ nhất) — chặn tải CSDL do khách gọi liên tục
 * @exports cachedLeague, LEAGUE_TTL_MS
 * @reuses -
 * @standards SEC (chống DoS), ALG (đệm có trần)
 * @change openspec/changes/add-learner-league
 */
/** Thời gian giữ đệm. */
export const LEAGUE_TTL_MS = 30_000;
const MAX_KEYS = 64;
const entries = new Map<string, { readonly at: number; readonly value: Promise<unknown> }>();

/** Giá trị đệm của `key` hoặc tải mới. */
export function cachedLeague<T>(key: string, now: number, load: () => Promise<T>, isT: (v: unknown) => v is T): Promise<T> {
  const hit = entries.get(key);
  if (hit && now - hit.at < LEAGUE_TTL_MS) return hit.value.then((v) => (isT(v) ? v : load()));
  const value = load();
  entries.delete(key);
  entries.set(key, { at: now, value });
  value.catch(() => { entries.delete(key); });
  for (const k of entries.keys()) { if (entries.size <= MAX_KEYS) break; entries.delete(k); }
  return value;
}
