/**
 * @file 05-source/backend/server/src/modules/billing/get-gift/route.ts
 * @purpose Route `get-gift` (công khai)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { getGiftContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getGiftContract, run);
