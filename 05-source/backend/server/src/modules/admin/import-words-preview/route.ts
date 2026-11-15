/**
 * @file 05-source/backend/server/src/modules/admin/import-words-preview/route.ts
 * @purpose POST /api/admin/words/import/preview — adminRoute(importWordsPreviewContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/add-dictionary-excel
 */
import { importWordsPreviewContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(importWordsPreviewContract, run);
