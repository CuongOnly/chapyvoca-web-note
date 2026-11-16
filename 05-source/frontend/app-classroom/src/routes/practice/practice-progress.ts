/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/practice-progress.ts
 * @purpose Tiến độ Luyện dịch theo nguồn + cấp (vị trí câu kế tiếp trong danh sách dễ → khó) lưu ở máy học viên (preferences "practiceProgress", JSON đọc lại qua kiểm tra): đọc một lần, ghi khi xong phiên
 * @exports progressKey, readCursor, saveCursor
 * @reuses @classplay/storage (createDexiePreferenceStore), @classplay/schemas (parseWith, practiceProgressSchema)
 * @standards SEC-24 (dữ liệu lưu là DATA: chỉ nhận số nguyên ≥ 0, khoá dạng nguồn:cấp), CC-05
 * @change openspec/changes/add-practice-progression
 */
import { parseWith, practiceProgressSchema } from "@classplay/schemas";
import { createDexiePreferenceStore, type PreferenceStore } from "@classplay/storage";

const KEY = "practiceProgress";
const MAX_CURSOR = 100_000;
let store: PreferenceStore | null = null;
const prefs = (): PreferenceStore => { store ??= createDexiePreferenceStore(); return store; };
let cache: Map<string, number> | null = null;

/** Khoá tiến độ của nguồn + cấp. */
export function progressKey(source: string, level: string): string {
  return source + ":" + level;
}

/** JSON hỏng → null. */
function parseJson(raw: unknown): unknown {
  if (typeof raw !== "string") return null;
  try { return JSON.parse(raw); } catch { return null; }
}

/** Đọc bảng tiến độ (hỏng/thiếu → rỗng). */
async function all(): Promise<Map<string, number>> {
  if (cache) return cache;
  const r = parseWith(practiceProgressSchema, parseJson(await prefs().get(KEY).catch(() => null)));
  cache = new Map(r.ok ? Object.entries(r.value) : []);
  return cache;
}

/** Vị trí câu kế tiếp (0 = từ đầu). */
export async function readCursor(key: string): Promise<number> {
  return (await all()).get(key) ?? 0;
}

/** Lưu vị trí câu kế tiếp. */
export async function saveCursor(key: string, cursor: number): Promise<void> {
  const next = new Map(await all());
  next.set(key, Math.max(0, Math.min(MAX_CURSOR, Math.trunc(cursor))));
  cache = next;
  await prefs().set(KEY, JSON.stringify(Object.fromEntries(next))).catch(() => undefined);
}
