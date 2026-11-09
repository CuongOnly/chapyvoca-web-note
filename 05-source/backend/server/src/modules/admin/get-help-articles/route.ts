/**
 * @file 05-source/backend/server/src/modules/admin/get-help-articles/route.ts
 * @purpose Route `get-help-articles` (quản trị)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getHelpArticlesContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(getHelpArticlesContract, run);
