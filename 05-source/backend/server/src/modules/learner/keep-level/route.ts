/**
 * @file 05-source/backend/server/src/modules/learner/keep-level/route.ts
 * @purpose Route `keep-level` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-kept-levels
 */
import { keepLevelContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(keepLevelContract, run);
