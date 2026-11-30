/**
 * @file 05-source/backend/server/src/modules/admin/index.ts
 * @purpose Danh sách route của nhóm admin (một dòng mỗi hành động)
 * @exports adminModule
 * @reuses core/app/register-modules
 * @standards TS-07, CC-01
 * @change openspec/changes/add-admin-console
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as adminCreateSchool } from "./admin-create-school/route";
import { route as adminCreateTeacher } from "./admin-create-teacher/route";
import { route as adminReissueEnrollment } from "./admin-reissue-enrollment/route";
import { route as exportMessages } from "./export-messages/route";
import { route as getAdminAudit } from "./get-admin-audit/route";
import { route as getAdminSchools } from "./get-admin-schools/route";
import { route as getAdminSettings } from "./get-admin-settings/route";
import { route as getMessages } from "./get-messages/route";
import { route as importMessagesApply } from "./import-messages-apply/route";
import { route as importMessagesPreview } from "./import-messages-preview/route";
import { route as exportWords } from "./export-words/route";
import { route as importWordsApply } from "./import-words-apply/route";
import { route as importWordsPreview } from "./import-words-preview/route";
import { route as getAdminCareers } from "./get-admin-careers/route";
import { route as getAdminCareer } from "./get-admin-career/route";
import { route as exportCareer } from "./export-career/route";
import { route as importCareerPreview } from "./import-career-preview/route";
import { route as importCareerApply } from "./import-career-apply/route";
import { route as adminResetCareer } from "./admin-reset-career/route";
import { route as getAdminFeedback } from "./get-admin-feedback/route";
import { route as getAdminPackItems } from "./get-admin-pack-items/route";
import { route as adminSetPackItem } from "./admin-set-pack-item/route";
import { route as adminResetPackItem } from "./admin-reset-pack-item/route";
import { route as exportPackItems } from "./export-pack-items/route";
import { route as importPackPreview } from "./import-pack-preview/route";
import { route as importPackApply } from "./import-pack-apply/route";
import { route as resetSiteSetting } from "./reset-site-setting/route";
import { route as setMessageEn } from "./set-message-en/route";
import { route as setSiteSetting } from "./set-site-setting/route";
import { route as adminSetWord } from "./admin-set-word/route";
import { route as adminDeleteWord } from "./admin-delete-word/route";

/** Route của nhóm admin. */
import { route as getSupportInbox } from "./get-support-inbox/route";
import { route as getAdminSupportThread } from "./get-admin-support-thread/route";
import { route as adminSupportReply } from "./admin-support-reply/route";
import { route as adminSupportStatus } from "./admin-support-status/route";
import { route as adminSupportDelete } from "./admin-support-delete/route";
import { route as getHelpArticles } from "./get-help-articles/route";
import { route as adminSetHelpArticle } from "./admin-set-help-article/route";
import { route as adminDeleteHelpArticle } from "./admin-delete-help-article/route";
import { route as getAssistantSettings } from "./get-assistant-settings/route";
import { route as adminSetAssistantSettings } from "./admin-set-assistant-settings/route";
import { route as adminSetPlanDiscount } from "./admin-set-plan-discount/route";

import { route as getAdminActivityStats } from "./get-admin-activity-stats/route";
import { route as getAdminUsers } from "./get-admin-users/route";
import { route as getAdminSessions } from "./get-admin-sessions/route";

import { route as getSupportRatings } from "./get-support-ratings/route";
import { route as setFreeAccess } from "./set-free-access/route";

export const adminModule: readonly RouteDef[] = [adminCreateSchool, adminCreateTeacher, adminReissueEnrollment, exportMessages, getAdminAudit, getAdminSchools, getAdminSettings, getMessages, importMessagesApply, importMessagesPreview, resetSiteSetting, setMessageEn, setSiteSetting, adminSetWord, adminDeleteWord, exportWords, importWordsPreview, importWordsApply, getSupportInbox, getAdminSupportThread, adminSupportReply, adminSupportStatus, adminSupportDelete, getHelpArticles, adminSetHelpArticle, adminDeleteHelpArticle, getAssistantSettings, adminSetAssistantSettings, adminSetPlanDiscount, getAdminActivityStats, getAdminUsers, getAdminSessions, getSupportRatings, setFreeAccess, getAdminCareers, getAdminCareer, exportCareer, importCareerPreview, importCareerApply, adminResetCareer, getAdminFeedback, getAdminPackItems, adminSetPackItem, adminResetPackItem, exportPackItems, importPackPreview, importPackApply];
