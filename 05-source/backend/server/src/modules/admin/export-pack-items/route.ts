/**
 * @file 05-source/backend/server/src/modules/admin/export-pack-items/route.ts
 * @purpose Route `export-pack-items` (chỉ platform_admin, binary .xlsx)
 * @exports route
 * @reuses core/auth/require-admin
 * @standards SEC-04, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import { exportPackItemsContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(exportPackItemsContract, run);
