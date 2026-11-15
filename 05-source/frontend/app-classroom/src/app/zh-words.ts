/**
 * @file 05-source/frontend/app-classroom/src/app/zh-words.ts
 * @purpose Từ do quản trị thêm (GET /api/public/zh-words) cho từ điển tra từ: hỏi máy chủ một lần mỗi lần mở trang (ETag → 304 khi không đổi), lưu bản sao vào IndexedDB (preferences "zhWords") để dùng offline; đọc lại luôn qua Zod
 * @exports adminWords
 * @reuses api-client (getZhWords), storage (createDexiePreferenceStore), schemas (zhWordSchema, parseWith), @classplay/content/zh (ZhWord)
 * @standards SEC-24 (Zod khi đọc bản sao), ADR-0015, rule 5 (chỉ ở Góc học tập, không trong lớp học)
 * @change openspec/changes/zh-learning-plus
 */
import { getZhWords } from "@classplay/api-client";
import type { ZhWord } from "@classplay/content/zh";
import { parseWith, zhWordListSchema, type ZhWordInput } from "@classplay/schemas";
import { createDexiePreferenceStore } from "@classplay/storage";
let loading: Promise<ReadonlyMap<string, ZhWord>> | null = null;

const toMap = (list: readonly ZhWordInput[]): ReadonlyMap<string, ZhWord> => new Map(list.map((w) => [w.zh, w]));

/** Bản sao offline (rỗng nếu chưa có / hỏng). */
async function cached(): Promise<readonly ZhWordInput[]> {
  try {
    const raw = await createDexiePreferenceStore().get("zhWords");
    const parsed = typeof raw === "string" ? parseWith(zhWordListSchema, JSON.parse(raw)) : null;
    return parsed?.ok ? parsed.value : [];
  } catch {
    return [];
  }
}

/** Tải mới (có mạng; máy chủ trả 304 nếu không đổi) rồi lưu bản sao; chỉ đọc bản sao khi offline / lỗi. */
async function load(): Promise<ReadonlyMap<string, ZhWord>> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return toMap(await cached());
  const r = await getZhWords().catch(() => null);
  if (!r?.ok) return toMap(await cached());
  void createDexiePreferenceStore().set("zhWords", JSON.stringify(r.value.words)).catch(() => undefined);
  return toMap(r.value.words);
}

/** Từ quản trị thêm (một lần mỗi lần mở trang). */
export function adminWords(): Promise<ReadonlyMap<string, ZhWord>> {
  loading ??= load();
  return loading;
}
