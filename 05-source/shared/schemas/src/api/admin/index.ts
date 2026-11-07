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
export { setMessageEnContract } from "./set-message-en.contract";
export { adminSetWordContract } from "./admin-set-word.contract";
export { adminDeleteWordContract } from "./admin-delete-word.contract";
