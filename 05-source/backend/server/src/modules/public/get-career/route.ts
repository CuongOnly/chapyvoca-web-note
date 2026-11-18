/**
 * @file 05-source/backend/server/src/modules/public/get-career/route.ts
 * @purpose Route `get-career` (công khai)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { getCareerContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getCareerContract, run);
