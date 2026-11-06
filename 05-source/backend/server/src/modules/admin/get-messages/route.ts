/**
 * @file 05-source/backend/server/src/modules/admin/get-messages/route.ts
 * @purpose GET /api/admin/messages — adminRoute(getMessagesContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/add-translation-manager
 */
import { getMessagesContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(getMessagesContract, run);
