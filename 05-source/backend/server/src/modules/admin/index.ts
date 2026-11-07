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
import { route as resetSiteSetting } from "./reset-site-setting/route";
import { route as setMessageEn } from "./set-message-en/route";
import { route as setSiteSetting } from "./set-site-setting/route";
import { route as adminSetWord } from "./admin-set-word/route";
import { route as adminDeleteWord } from "./admin-delete-word/route";

/** Route của nhóm admin. */
export const adminModule: readonly RouteDef[] = [adminCreateSchool, adminCreateTeacher, adminReissueEnrollment, exportMessages, getAdminAudit, getAdminSchools, getAdminSettings, getMessages, importMessagesApply, importMessagesPreview, resetSiteSetting, setMessageEn, setSiteSetting, adminSetWord, adminDeleteWord];
