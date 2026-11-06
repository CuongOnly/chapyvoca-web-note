/**
 * @file 05-source/backend/server/src/modules/public/get-i18n/route.ts
 * @purpose GET /api/public/i18n — publicRoute(getI18nContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/add-translation-manager
 */
import { getI18nContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getI18nContract, run);
