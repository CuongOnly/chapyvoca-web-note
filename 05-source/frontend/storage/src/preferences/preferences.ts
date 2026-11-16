/**
 * @file 05-source/frontend/storage/src/preferences/preferences.ts
 * @purpose Port for small UI preferences (locale, theme, scheme, quiet); never S1 (SEC-12)
 * @exports PreferenceKey, PreferenceStore
 * @reuses -
 * @standards SEC-12, CC-04
 * @change openspec/changes/host-shell
 */

/** Allowed preference keys (closed list: nothing sensitive can be stored by accident). */
export type PreferenceKey = "locale" | "gradeBand" | "scheme" | "quiet" | "siteSettings" | "i18nOverrides" | "zhWords" | "hskLevel" | "xpSyncedAt" | "practiceSettings" | "practiceProgress"; // practiceProgress = vị trí câu kế tiếp theo nguồn+cấp (JSON, add-practice-progression); practiceSettings = cài đặt Luyện dịch (JSON, add-practice-translate); bản sao cài đặt công khai + bản dịch đã xuất bản (JSON, ADR-0013 §3, §6); hskLevel = cấp HSK học viên chọn, xpSyncedAt = mốc XP đã gửi lên tài khoản (ADR-0017, không phải S1)

/** Key/value store for UI preferences. Values come back as unknown: callers validate them. */
export interface PreferenceStore {
  get(key: PreferenceKey): Promise<unknown>;
  set(key: PreferenceKey, value: string | boolean): Promise<void>;
}
