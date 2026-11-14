/**
 * @file 05-source/backend/server/src/modules/learner/rate-support-message/route.ts
 * @purpose Route `rate-support-message`
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { rateSupportMessageContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(rateSupportMessageContract, run);
