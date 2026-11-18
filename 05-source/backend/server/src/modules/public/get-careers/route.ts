/**
 * @file 05-source/backend/server/src/modules/public/get-careers/route.ts
 * @purpose Route `get-careers` (công khai)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { getCareersContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getCareersContract, run);
