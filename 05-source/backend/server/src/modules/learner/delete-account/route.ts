/**
 * @file 05-source/backend/server/src/modules/learner/delete-account/route.ts
 * @purpose Route `delete-account`
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-learner-privacy-rights
 */
import { deleteAccountContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(deleteAccountContract, run);
