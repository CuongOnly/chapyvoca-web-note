/**
 * @file 05-source/frontend/storage/src/preferences/preferences.ts
 * @purpose Port for small UI preferences (locale, theme, scheme, quiet); never S1 (SEC-12)
 * @exports PreferenceKey, PreferenceStore
 * @reuses -
 * @standards SEC-12, CC-04
 * @change openspec/changes/host-shell
 */

/** Allowed preference keys (closed list: nothing sensitive can be stored by accident). */
export type PreferenceKey = "locale" | "gradeBand" | "scheme" | "quiet" | "siteSettings" | "i18nOverrides" | "zhWords" | "hskLevel" | "xpSyncedAt" | "practiceSettings" | "practiceProgress" | "celebratedLevels" | "mascot" | "lastGame" | "lessonOptions" | "progressSyncedAt" | "ratedAt" | "rateLaterAt" | "pendingGift" | "signedIn" | "pendingOrder" | "learnerSnap" | "appBuild"; // appBuild = mã bản build lần chạy trước (fix-app-update: đổi → dọn bộ đệm, không đụng tiến độ); // learnerSnap = bản tóm tắt học viên lần trước (JSON: tên Google, ảnh, hồ sơ học — không email/token; fix-slow-sign-in) để mở lại trang nhận tài khoản ngay; // pendingOrder = đơn mua gói đang chờ chuyển khoản (JSON đúng hình dạng create-billing-order, add-paywall) — tải lại trang vẫn thấy QR; // signedIn = "0"/"1" lần kiểm phiên gần nhất (chỉ cờ, không phải thông tin đăng nhập — khách quay lại thấy lời mời ngay);  pendingGift = lượt tặng Chapy bó cỏ còn chờ (JSON, dùng lại mã khi tải lại trang); ratedAt / rateLaterAt = mốc (ms) đã gửi đánh giá 5 sao / bấm "để sau" (add-launch-access); progressSyncedAt = mốc (ms) lần trả lời mới nhất đã gửi lên tài khoản (add-progress-sync); // lessonOptions = cách chạy lượt trong lớp (quay chọn người → câu hỏi / hỏi trước) + pháo hoa khi đúng (JSON); lastGame = trò vừa chơi để lần sau mở trò khác; celebratedLevels = các cấp HSK đã bắn pháo chúc mừng (JSON, add-delight-effects); mascot = ẩn Chapy tới thời điểm (số ms); practiceProgress = vị trí câu kế tiếp theo nguồn+cấp (JSON, add-practice-progression); practiceSettings = cài đặt Luyện dịch (JSON, add-practice-translate); bản sao cài đặt công khai + bản dịch đã xuất bản (JSON, ADR-0013 §3, §6); hskLevel = cấp HSK học viên chọn, xpSyncedAt = mốc XP đã gửi lên tài khoản (ADR-0017, không phải S1)

/** Key/value store for UI preferences. Values come back as unknown: callers validate them. */
export interface PreferenceStore {
  get(key: PreferenceKey): Promise<unknown>;
  set(key: PreferenceKey, value: string | boolean): Promise<void>;
}
