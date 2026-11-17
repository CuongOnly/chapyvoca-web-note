/**
 * @file 05-source/backend/server/src/modules/learner/get-learner-progress/route.ts
 * @purpose Route `get-learner-progress` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-progress-sync
 */
import { getLearnerProgressContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(getLearnerProgressContract, run);
