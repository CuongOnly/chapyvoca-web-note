/**
 * @file 05-source/backend/server/src/modules/public/get-zh-pack/route.ts
 * @purpose Route GET /api/learn/packs/:file (công khai; biết người đăng nhập nếu có)
 * @exports route
 * @reuses core/http/route-from-contract (publicUserRoute), schemas (getZhPackContract)
 * @standards SEC-04, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { getZhPackContract } from "@classplay/schemas";
import { publicUserRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicUserRoute(getZhPackContract, run);
