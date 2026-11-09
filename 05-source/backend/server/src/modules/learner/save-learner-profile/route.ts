/**
 * @file 05-source/backend/server/src/modules/learner/save-learner-profile/route.ts
 * @purpose Route `save-learner-profile` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { saveLearnerProfileContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(saveLearnerProfileContract, run);
