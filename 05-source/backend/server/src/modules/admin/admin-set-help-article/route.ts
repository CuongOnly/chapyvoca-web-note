/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-help-article/route.ts
 * @purpose Route `admin-set-help-article` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSetHelpArticleContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(adminSetHelpArticleContract, run);
