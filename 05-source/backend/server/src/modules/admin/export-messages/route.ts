/**
 * @file 05-source/backend/server/src/modules/admin/export-messages/route.ts
 * @purpose GET /api/admin/messages/export — adminRoute(exportMessagesContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/add-translation-manager
 */
import { exportMessagesContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = adminRoute(exportMessagesContract, run);
