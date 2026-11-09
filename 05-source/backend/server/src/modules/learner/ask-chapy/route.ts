/**
 * @file 05-source/backend/server/src/modules/learner/ask-chapy/route.ts
 * @purpose Route `ask-chapy` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { askChapyContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(askChapyContract, run);
