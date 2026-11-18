/**
 * @file 05-source/frontend/app-classroom/src/app/api-lazy.ts
 * @purpose Điểm nạp lười DUY NHẤT của api-client cho app học: chỉ re-export các hàm app thật sự gọi. `import("@classplay/api-client")` lấy CẢ namespace → bundler giữ mọi hàm (kể cả ~36 hợp đồng admin, ~9 KB gzip trong shell); nạp lười module này thì phần không dùng bị loại.
 * @exports các hàm api-client app học dùng
 * @reuses @classplay/api-client
 * @standards PERFORMANCE §3 (ngân sách shell), TS-07
 * @change openspec/changes/add-workbook-examples
 */
export {
  completeSection, createBillingOrder, getBillingOrder, getBillingPlans, getCareer, getCareers, getLeague, getLearnerProfile, getLearnerProgress, getMyAccess, getMyLeague,
  saveLearnerProfile, sessionHeartbeat, signInWithGoogle, signOut, syncLearnerProgress, syncLearnerXp,
} from "@classplay/api-client";
