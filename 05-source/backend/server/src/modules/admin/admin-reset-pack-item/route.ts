/**
 * @file 05-source/backend/server/src/modules/admin/admin-reset-pack-item/route.ts
 * @purpose Route `admin-reset-pack-item` (chỉ platform_admin)
 * @exports route
 * @reuses core/auth/require-admin
 * @standards SEC-04
 * @change openspec/changes/add-admin-hsk-cms
 */
import { adminResetPackItemContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminResetPackItemContract, run);
