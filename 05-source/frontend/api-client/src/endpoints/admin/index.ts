/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/index.ts
 * @purpose Barrel lời gọi nhóm admin
 * @exports adminCreateSchool, adminCreateTeacher, adminReissueEnrollment, exportMessages, getAdminAudit, getAdminSchools, getAdminSettings, getMessages, importMessagesApply, importMessagesPreview, resetSiteSetting, setMessageEn, setSiteSetting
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
export { resetSiteSetting } from "./reset-site-setting.api";
export { setMessageEn } from "./set-message-en.api";
export { setSiteSetting } from "./set-site-setting.api";
