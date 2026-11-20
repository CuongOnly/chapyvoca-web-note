/**
 * @file 05-source/backend/server/src/modules/learner/send-support-message/route.ts
 * @purpose Route `send-support-message` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { sendSupportMessageContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(sendSupportMessageContract, run);
