/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-word/route.ts
 * @purpose Route `admin-set-word` (chỉ platform_admin)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-04
 * @change openspec/changes/zh-learning-plus
 */
import { adminSetWordContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminSetWordContract, run);
