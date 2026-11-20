/**
 * @file 05-source/backend/server/src/modules/billing/create-gift/route.ts
 * @purpose Route `create-gift` (công khai, nhận biết học viên nếu đã đăng nhập)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { createGiftContract } from "@classplay/schemas";
import { publicUserRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicUserRoute(createGiftContract, run);
