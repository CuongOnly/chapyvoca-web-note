/**
 * @file 05-source/backend/server/src/modules/learner/record-consent/route.ts
 * @purpose Route `record-consent`
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-learner-privacy-rights
 */
import { recordConsentContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(recordConsentContract, run);
