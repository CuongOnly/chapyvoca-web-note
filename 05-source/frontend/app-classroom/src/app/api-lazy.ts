/**
 * @file 05-source/frontend/app-classroom/src/app/api-lazy.ts
 * @purpose Điểm nạp lười api-client cho PHẦN CHUNG của app học (tài khoản, đồng bộ tiến độ/XP, hiện diện): chỉ re-export các hàm này. `import("@classplay/api-client")` lấy CẢ namespace → bundler giữ mọi hàm; các hàm chỉ trang học/mua gói/tặng cỏ dùng nằm ở api-zone (chunk zone-learn) để không cộng vào ngân sách phần chung
 * @exports các hàm api-client phần chung dùng
 * @reuses @classplay/api-client
 * @standards PERFORMANCE §3 (ngân sách shell), TS-07
 * @change openspec/changes/add-launch-access
 */
export {
  completeSection, getLearnerProfile, getLearnerProgress, saveLearnerProfile, sessionHeartbeat, signInWithGoogle, signOut, syncLearnerProgress, syncLearnerXp,
} from "@classplay/api-client";
