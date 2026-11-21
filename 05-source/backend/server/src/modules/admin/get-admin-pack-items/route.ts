/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-pack-items/route.ts
 * @purpose Route `get-admin-pack-items` (chỉ platform_admin)
 * @exports route
 * @reuses core/auth/require-admin
 * @standards SEC-04
 * @change openspec/changes/add-admin-hsk-cms
 */
import { getAdminPackItemsContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(getAdminPackItemsContract, run);
