/**
 * @file 05-source/backend/server/src/modules/learner/sync-learner-progress/route.ts
 * @purpose Route `sync-learner-progress` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-progress-sync
 */
import { syncLearnerProgressContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(syncLearnerProgressContract, run);
