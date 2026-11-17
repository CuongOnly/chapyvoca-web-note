/**
 * @file 05-source/frontend/app-classroom/src/features/delight/prefs.ts
 * @purpose MỘT kho preferences cho cả gói hiệu ứng (một kết nối IndexedDB cho cả phiên — không mở kết nối mới mỗi lần đọc/ghi)
 * @exports delightPrefs
 * @reuses @classplay/storage (createDexiePreferenceStore)
 * @standards rule 4 (không rò tài nguyên), PERFORMANCE §8
 * @change openspec/changes/add-delight-effects
 */
import { createDexiePreferenceStore, type PreferenceStore } from "@classplay/storage";

let store: PreferenceStore | null = null;

/** Kho preferences dùng chung của gói hiệu ứng. */
export function delightPrefs(): PreferenceStore {
  store ??= createDexiePreferenceStore();
  return store;
}
