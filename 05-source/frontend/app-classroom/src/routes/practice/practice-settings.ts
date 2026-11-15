/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/practice-settings.ts
 * @purpose Cài đặt Luyện dịch (TAB 4 + số lần lặp lại câu sai + chế độ/nguồn/cấp đã chọn) quản lý tập trung: một bản trong bộ nhớ + người nghe (đổi là áp ngay, không tải lại câu đang làm), lưu bền IndexedDB (preferences "practiceSettings"), đọc lại luôn qua Zod (hỏng/thiếu trường → mặc định), khôi phục mặc định
 * @exports PracticeSettings, practiceDefaults, usePracticeSettings, updatePracticeSettings, resetPracticeSettings
 * @reuses @classplay/storage (createDexiePreferenceStore — một kho dùng chung), @classplay/schemas (parseWith), @classplay/schemas/zh/practice-settings (schema)
 * @standards SEC-12 (không S1, chỉ tuỳ chọn giao diện), CC-05, rule 7
 * @change openspec/changes/add-practice-translate
 */
import { parseWith } from "@classplay/schemas";
import { practiceSettingsSchema as schema, type PracticeSettings } from "@classplay/schemas/zh/practice-settings";
import { createDexiePreferenceStore, type PreferenceStore } from "@classplay/storage";
import { useEffect, useSyncExternalStore } from "react";

export type { PracticeSettings } from "@classplay/schemas/zh/practice-settings";
let defaults: PracticeSettings | null = null;
/** Mặc định (cũng là kết quả khi dữ liệu lưu hỏng); tính lười — không chạy Zod lúc nạp chunk (thứ tự khởi tạo chunk). */
export function practiceDefaults(): PracticeSettings {
  defaults ??= schema.parse({});
  return defaults;
}

const KEY = "practiceSettings";
let store: PreferenceStore | null = null;
/** MỘT kho cho cả phiên (không mở kết nối IndexedDB mới mỗi lần đổi). */
const prefs = (): PreferenceStore => { store ??= createDexiePreferenceStore(); return store; };
let current: PracticeSettings | null = null;
const now = (): PracticeSettings => current ?? practiceDefaults();
let loaded = false;
const listeners = new Set<() => void>();
const emit = (): void => { for (const l of listeners) l(); };

/** JSON hỏng → null (để Zod trả mặc định). */
function parseJson(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return null; }
}

/** Đọc bản đã lưu một lần (JSON → Zod; lỗi → giữ mặc định). */
async function loadOnce(): Promise<void> {
  if (loaded) return;
  loaded = true;
  const raw = await prefs().get(KEY).catch(() => null);
  if (typeof raw !== "string") return;
  const r = parseWith(schema, parseJson(raw)); // khoá độc/quá sâu bị chặn trước Zod
  if (!r.ok) return;
  current = r.value;
  emit();
}

/** Đổi một phần cài đặt: áp ngay cho mọi màn đang mở rồi lưu bền. */
export function updatePracticeSettings(patch: Partial<PracticeSettings>): void {
  current = schema.parse({ ...now(), ...patch });
  emit();
  void prefs().set(KEY, JSON.stringify(current)).catch(() => undefined);
}

/** Khôi phục mặc định (giữ chế độ/nguồn/cấp đang chọn để không mất bài). */
export function resetPracticeSettings(): void {
  const c = now();
  updatePracticeSettings({ ...practiceDefaults(), mode: c.mode, source: c.source, level: c.level });
}

/** Cài đặt hiện tại, cập nhật trực tiếp khi đổi. */
export function usePracticeSettings(): PracticeSettings {
  useEffect(() => { void loadOnce(); }, []);
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, now, practiceDefaults);
}
