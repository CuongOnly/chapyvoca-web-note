/**
 * @file 05-source/backend/server/src/modules/public/get-zh-words/route.ts
 * @purpose Route `get-zh-words` (công khai)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/zh-learning-plus
 */
import { getZhWordsContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getZhWordsContract, run);
