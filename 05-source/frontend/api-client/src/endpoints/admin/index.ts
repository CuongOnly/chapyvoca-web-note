/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/index.ts
 * @purpose Barrel lời gọi nhóm admin
 * @exports adminCreateSchool, adminCreateTeacher, adminReissueEnrollment, exportMessages, getAdminAudit, getAdminSchools, getAdminSettings, getMessages, importMessagesApply, importMessagesPreview, resetSiteSetting, setMessageEn, setSiteSetting, adminSetWord, adminDeleteWord, exportWords, importWordsPreview, importWordsApply
 * @reuses -
 * @standards TS-07, CC-01
 * @change openspec/changes/add-admin-console
 */
export { adminCreateSchool } from "./admin-create-school.api";
export { adminCreateTeacher } from "./admin-create-teacher.api";
export { adminReissueEnrollment } from "./admin-reissue-enrollment.api";
export { exportMessages } from "./export-messages.api";
export { getAdminAudit } from "./get-admin-audit.api";
export { getAdminSchools } from "./get-admin-schools.api";
export { getAdminSettings } from "./get-admin-settings.api";
export { getMessages } from "./get-messages.api";
export { importMessagesApply } from "./import-messages-apply.api";
export { importMessagesPreview } from "./import-messages-preview.api";
export { exportWords } from "./export-words.api";
export { importWordsApply } from "./import-words-apply.api";
export { importWordsPreview } from "./import-words-preview.api";
export { resetSiteSetting } from "./reset-site-setting.api";
export { setMessageEn } from "./set-message-en.api";
export { adminSetWord } from "./admin-set-word.api";
export { adminDeleteWord } from "./admin-delete-word.api";
export { setSiteSetting } from "./set-site-setting.api";
export { getSupportInbox } from "./get-support-inbox.api";
export { getAdminSupportThread } from "./get-admin-support-thread.api";
export { adminSupportReply } from "./admin-support-reply.api";
export { adminSupportStatus } from "./admin-support-status.api";
export { adminSupportDelete } from "./admin-support-delete.api";
export { getHelpArticles } from "./get-help-articles.api";
export { adminSetHelpArticle } from "./admin-set-help-article.api";
export { adminDeleteHelpArticle } from "./admin-delete-help-article.api";
export { getAssistantSettings } from "./get-assistant-settings.api";
export { adminSetAssistantSettings } from "./admin-set-assistant-settings.api";
export { adminSetPlanDiscount } from "./admin-set-plan-discount.api";
export { getAdminActivityStats } from "./get-admin-activity-stats.api";
export { getAdminUsers } from "./get-admin-users.api";
export { getAdminSessions } from "./get-admin-sessions.api";
export { getSupportRatings } from "./get-support-ratings.api";
export { setFreeAccess } from "./set-free-access.api";
export { getAdminCareers } from "./get-admin-careers.api";
export { getAdminCareer } from "./get-admin-career.api";
export { exportCareer } from "./export-career.api";
export { importCareerPreview } from "./import-career-preview.api";
export { importCareerApply } from "./import-career-apply.api";
export { adminResetCareer } from "./admin-reset-career.api";
export { getAdminFeedback } from "./get-admin-feedback.api";
export { getAdminPackItems } from "./get-admin-pack-items.api";
export { adminSetPackItem } from "./admin-set-pack-item.api";
export { adminResetPackItem } from "./admin-reset-pack-item.api";
export { exportPackItems } from "./export-pack-items.api";
export { importPackPreview } from "./import-pack-preview.api";
export { importPackApply } from "./import-pack-apply.api";
