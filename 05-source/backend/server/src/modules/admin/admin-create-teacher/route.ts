/**
 * @file 05-source/backend/server/src/modules/admin/admin-create-teacher/route.ts
 * @purpose POST /api/admin/teachers — adminRoute(adminCreateTeacherContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/add-admin-console
 */
import { adminCreateTeacherContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `admin-create-teacher`. */
export const route = adminRoute(adminCreateTeacherContract, run);
