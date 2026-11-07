/**
 * @file 05-source/backend/server/src/modules/admin/admin-delete-word/route.ts
 * @purpose Route `admin-delete-word` (chỉ platform_admin)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-04
 * @change openspec/changes/zh-learning-plus
 */
import { adminDeleteWordContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminDeleteWordContract, run);
