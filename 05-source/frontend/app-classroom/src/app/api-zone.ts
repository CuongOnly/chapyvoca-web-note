/**
 * @file 05-source/frontend/app-classroom/src/app/api-zone.ts
 * @purpose Điểm nạp lười api-client cho các khu (Học theo nghề, thi đua, mở khoá/mua gói, tặng Chapy bó cỏ, đánh giá 5 sao): nằm trong chunk zone-learn (vite.config) — không cộng vào ngân sách phần chung
 * @exports các hàm api-client các khu dùng
 * @reuses @classplay/api-client
 * @standards PERFORMANCE §3, TS-07
 * @change openspec/changes/add-launch-access
 */
export {
  createBillingOrder, createGift, deleteAccount, getBillingOrder, getBillingPlans, getCareer, getCareers, getGift, getLeague, getMyAccess, getMyLeague, keepLevel, recordConsent, submitRating,
} from "@classplay/api-client";
