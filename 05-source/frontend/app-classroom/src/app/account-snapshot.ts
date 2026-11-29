/**
 * @file 05-source/frontend/app-classroom/src/app/account-snapshot.ts
 * @purpose Bản tóm tắt học viên lần trước (preferences "learnerSnap": tên Google, ảnh đại diện, đã liên kết, hồ sơ học — KHÔNG email, KHÔNG token): mở lại trang thì nhận lại tài khoản ngay, máy chủ (có thể đang ngủ dậy) xác nhận ở nền; máy chủ báo chưa đăng nhập → xoá. Kiểm hình dạng bằng tay (không kéo Zod vào chunk chính)
 * @exports LearnerSnap, readSnap, writeSnap, clearSnap
 * @reuses @classplay/storage (preferences)
 * @standards SEC-01/SEC-12 (không S1, không token trong IndexedDB), SEC-24 (dữ liệu đọc lại là DATA: kiểm từng trường), CC-05
 * @change openspec/changes/fix-slow-sign-in
 */
import type { LearnerProfile } from "@classplay/schemas";
import { createDexiePreferenceStore } from "@classplay/storage";

/** Bản tóm tắt học viên (chỉ để hiện ngay; máy chủ vẫn quyết định). */
export interface LearnerSnap { readonly googleName: string; readonly googleImage: string | null; readonly googleLinked: boolean; readonly profile: LearnerProfile | null }

const KEY = "learnerSnap";
const MAX_TEXT = 500;
const LEVELS = new Set(["0", "1", "2", "3", "4", "5", "6", "7-9"]);

const isText = (x: unknown, max = MAX_TEXT): x is string => typeof x === "string" && x.length > 0 && x.length <= max;
const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Hồ sơ đọc lại có đủ trường đúng kiểu không. */
function isProfile(x: unknown): x is LearnerProfile {
  return isRecord(x) && isText(x["displayName"], 40) && typeof x["hskLevel"] === "string" && LEVELS.has(x["hskLevel"])
    && isText(x["persona"], 20) && isText(x["goal"], 20) && typeof x["dailyMinutes"] === "number" && typeof x["hideName"] === "boolean";
}

/** Bản tóm tắt đọc lại có hợp lệ không (ảnh chỉ nhận https). */
function isSnap(x: unknown): x is LearnerSnap {
  if (!isRecord(x) || !isText(x["googleName"], 80) || x["googleName"].includes("@") || typeof x["googleLinked"] !== "boolean") return false; // tên dạng email → bỏ (không giữ email)
  const img = x["googleImage"];
  return (img === null || (isText(img) && img.startsWith("https://"))) && (x["profile"] === null || isProfile(x["profile"]));
}

/** Đọc bản tóm tắt (null = không có / hỏng / không có IndexedDB). */
export async function readSnap(): Promise<LearnerSnap | null> {
  try {
    const raw = await createDexiePreferenceStore().get(KEY);
    const data: unknown = typeof raw === "string" ? JSON.parse(raw) : null;
    return isSnap(data) ? data : null;
  } catch {
    return null;
  }
}

/** Ghi bản tóm tắt sau khi máy chủ xác nhận (lỗi lưu trữ bỏ qua; tên dạng email → không ghi). */
export function writeSnap(s: LearnerSnap): void {
  if (s.googleName.includes("@")) { void clearSnap(); return; }
  const v: LearnerSnap = { googleName: s.googleName, googleImage: s.googleImage, googleLinked: s.googleLinked, profile: s.profile };
  void createDexiePreferenceStore().set(KEY, JSON.stringify(v)).catch(() => undefined);
}

/** Xoá bản tóm tắt (đăng xuất / máy chủ báo chưa đăng nhập); chờ được (đăng xuất trên máy dùng chung). */
export function clearSnap(): Promise<void> {
  return createDexiePreferenceStore().set(KEY, "").catch(() => undefined);
}
