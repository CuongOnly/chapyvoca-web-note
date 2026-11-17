/**
 * @file 05-source/backend/server/src/modules/admin/set-free-access/route.ts
 * @purpose Route POST /api/admin/free-access (chỉ platform_admin)
 * @exports route
 * @reuses core/http/route-from-contract, schemas (setFreeAccessContract)
 * @standards SEC-04, ADR-0019 §7
 * @change openspec/changes/add-paywall
 */
import { setFreeAccessContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(setFreeAccessContract, run);
