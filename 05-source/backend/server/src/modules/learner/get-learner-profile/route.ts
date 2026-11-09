/**
 * @file 05-source/backend/server/src/modules/learner/get-learner-profile/route.ts
 * @purpose Route `get-learner-profile` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { getLearnerProfileContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(getLearnerProfileContract, run);
