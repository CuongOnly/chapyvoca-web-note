/**
 * @file 05-source/shared/schemas/src/api/admin/index.ts
 * @purpose Barrel hợp đồng nhóm admin
 * @exports every *.contract.ts in this folder
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/add-admin-console
 */
export { getAdminSettingsContract } from "./get-admin-settings.contract";
export { setSiteSettingContract } from "./set-site-setting.contract";
export { resetSiteSettingContract } from "./reset-site-setting.contract";
export { getAdminAuditContract } from "./get-admin-audit.contract";
export { getAdminSchoolsContract } from "./get-admin-schools.contract";
export { adminCreateSchoolContract } from "./admin-create-school.contract";
export { adminCreateTeacherContract } from "./admin-create-teacher.contract";
export { adminReissueEnrollmentContract } from "./admin-reissue-enrollment.contract";
export { exportMessagesContract, XLSX_TYPE } from "./export-messages.contract";
export { getMessagesContract } from "./get-messages.contract";
export { importMessagesApplyContract } from "./import-messages-apply.contract";
export { importMessagesPreviewContract } from "./import-messages-preview.contract";
export { exportWordsContract, wordRowSchema } from "./export-words.contract";
export type { WordRow } from "./export-words.contract";
export { importWordsApplyContract } from "./import-words-apply.contract";
export { importWordsPreviewContract } from "./import-words-preview.contract";
export { setMessageEnContract } from "./set-message-en.contract";
export { adminSetWordContract } from "./admin-set-word.contract";
export { adminDeleteWordContract } from "./admin-delete-word.contract";
export { getSupportInboxContract } from "./get-support-inbox.contract";
export { getAdminSupportThreadContract } from "./get-admin-support-thread.contract";
export { adminSupportReplyContract } from "./admin-support-reply.contract";
export { adminSupportStatusContract } from "./admin-support-status.contract";
export { adminSupportDeleteContract } from "./admin-support-delete.contract";
export { getHelpArticlesContract } from "./get-help-articles.contract";
export { adminSetHelpArticleContract } from "./admin-set-help-article.contract";
export { adminDeleteHelpArticleContract } from "./admin-delete-help-article.contract";
export { getAssistantSettingsContract } from "./get-assistant-settings.contract";
export { adminSetAssistantSettingsContract } from "./admin-set-assistant-settings.contract";
export { adminSetPlanDiscountContract } from "./admin-set-plan-discount.contract";
export { getAdminActivityStatsContract } from "./get-admin-activity-stats.contract";
export { getAdminUsersContract } from "./get-admin-users.contract";
export { getAdminSessionsContract } from "./get-admin-sessions.contract";
export { getSupportRatingsContract } from "./get-support-ratings.contract";
export { setFreeAccessContract } from "./set-free-access.contract";
export { adminCareerSummarySchema, careerCountsSchema, getAdminCareersContract } from "./get-admin-careers.contract";
export { getAdminCareerContract } from "./get-admin-career.contract";
export { exportCareerContract } from "./export-career.contract";
export { CAREER_FILE_BASE64_MAX, CAREER_FILE_MAX, careerProblemSchema, importCareerPreviewContract } from "./import-career-preview.contract";
export type { CareerProblem } from "./import-career-preview.contract";
export { importCareerApplyContract } from "./import-career-apply.contract";
export { adminResetCareerContract } from "./admin-reset-career.contract";
export { getAdminFeedbackContract } from "./get-admin-feedback.contract";
export { getAdminPackItemsContract } from "./get-admin-pack-items.contract";
export { adminSetPackItemContract } from "./admin-set-pack-item.contract";
export { adminResetPackItemContract } from "./admin-reset-pack-item.contract";
export { exportPackItemsContract } from "./export-pack-items.contract";
export { importPackPreviewContract } from "./import-pack-preview.contract";
export { importPackApplyContract } from "./import-pack-apply.contract";
