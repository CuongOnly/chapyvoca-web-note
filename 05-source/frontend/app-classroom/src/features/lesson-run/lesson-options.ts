/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/lesson-options.ts
 * @purpose Tuỳ chọn lượt học trong lớp (lưu trên máy, preferences "lessonOptions"): cách chạy — "pick-first" quay/soi chọn người rồi hiện câu hỏi có đáp án bấm được (mặc định, chủ dự án 2026-11-17) hoặc "ask-first" hỏi trước – gọi tên sau; pháo hoa khi trả lời đúng (mặc định bật; im lặng / giảm chuyển động vẫn thắng)
 * @exports LessonFlow, LessonOptions, DEFAULT_LESSON_OPTIONS, parseLessonOptions, lessonOptions, useLessonOptions, setLessonOptions
 * @reuses @classplay/storage (createDexiePreferenceStore)
 * @standards rule 8 (im lặng / giảm chuyển động thắng), CC-05 (dữ liệu lưu được kiểm lại), UX-01
 * @change openspec/changes/add-lesson-pick-first
 */
import { createDexiePreferenceStore, type PreferenceStore } from "@classplay/storage";
import { useEffect, useSyncExternalStore } from "react";

/** Cách chạy một lượt. */
export type LessonFlow = "pick-first" | "ask-first";

/** Tuỳ chọn lượt học. */
export interface LessonOptions { readonly flow: LessonFlow; readonly confetti: boolean }

/** Mặc định: quay chọn người → câu hỏi; pháo hoa bật. */
export const DEFAULT_LESSON_OPTIONS: LessonOptions = { flow: "pick-first", confetti: true };

const KEY = "lessonOptions";
let current = DEFAULT_LESSON_OPTIONS;
let loaded = false;
let store: PreferenceStore | null = null;
const listeners = new Set<() => void>();
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const prefs = (): PreferenceStore => { store ??= createDexiePreferenceStore(); return store; };

/** Đọc lại dữ liệu đã lưu (hỏng / thiếu → mặc định từng trường). */
export function parseLessonOptions(raw: unknown): LessonOptions {
  let v: unknown = null;
  try { v = typeof raw === "string" ? JSON.parse(raw) : null; } catch { /* hỏng → mặc định */ }
  const o = typeof v === "object" && v !== null ? v : {};
  return { flow: "flow" in o && o.flow === "ask-first" ? "ask-first" : "pick-first", confetti: !("confetti" in o) || o.confetti !== false };
}

/** Tuỳ chọn hiện tại (đọc đồng bộ, dùng trong lượt chơi). */
export const lessonOptions = (): LessonOptions => current;

/** Đổi + lưu tuỳ chọn. */
export function setLessonOptions(patch: Partial<LessonOptions>): void {
  current = { ...current, ...patch };
  for (const l of listeners) l();
  void prefs().set(KEY, JSON.stringify(current)).catch(() => undefined);
}

/** Tuỳ chọn (nạp từ máy lần đầu; vẽ lại khi đổi). */
export function useLessonOptions(): LessonOptions {
  useEffect(() => {
    if (loaded) return;
    loaded = true;
    void prefs().get(KEY).then((raw) => { current = parseLessonOptions(raw); for (const l of listeners) l(); }, () => undefined);
  }, []);
  return useSyncExternalStore(subscribe, () => current, () => DEFAULT_LESSON_OPTIONS);
}
