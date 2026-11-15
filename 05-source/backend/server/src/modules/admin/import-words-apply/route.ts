/**
 * @file 05-source/backend/server/src/modules/admin/import-words-apply/route.ts
 * @purpose POST /api/admin/words/import/apply — adminRoute(importWordsApplyContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/add-dictionary-excel
 */
import { importWordsApplyContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(importWordsApplyContract, run);
