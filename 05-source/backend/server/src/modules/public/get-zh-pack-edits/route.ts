/**
 * @file 05-source/backend/server/src/modules/public/get-zh-pack-edits/route.ts
 * @purpose Route `get-zh-pack-edits` (công khai, tự gắn ETag → 304)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { getZhPackEditsContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getZhPackEditsContract, run);
